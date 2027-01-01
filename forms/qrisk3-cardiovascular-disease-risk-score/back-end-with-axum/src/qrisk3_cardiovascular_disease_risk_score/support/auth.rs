//! Bearer-token authentication, record-level authorization, and audit middleware
//! for the connected QRISK3 pilot (Phase 15 P1-05).

use std::sync::Arc;

use axa::{prelude::ErrorDetail, AppContext, Environment, Error, Result};
use axum::{
    extract::{Request, State},
    http::{header, HeaderValue, Method, StatusCode},
    middleware::Next,
    response::{IntoResponse, Response},
};
use uuid::Uuid;

use crate::support::{
    audit::{parse_resource_from_path, record_audit_event, AuditEntry},
    db,
};

/// Role assigned to an authenticated caller.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Role {
    /// Administrative access across all records.
    Admin,
    /// Clinical staff access across all records.
    Clinician,
    /// Patient access strictly scoped to their own `patient_id` (read-only).
    Patient(Uuid),
}

/// Principal attached to each authenticated request.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct AuthPrincipal {
    /// Stable subject identifier (recorded in `audit_logs`, never a secret token).
    pub subject: String,
    /// Role and optional record scope.
    pub role: Role,
    /// True when verified from a bearer token; false only for local dev fallback.
    pub authenticated: bool,
}

impl AuthPrincipal {
    /// Local development / unconfigured test fallback principal.
    #[must_use]
    pub fn local_dev() -> Self {
        Self {
            subject: "local-dev".to_string(),
            role: Role::Clinician,
            authenticated: false,
        }
    }

    /// True if this caller may create, update, patch, or delete clinical records.
    #[must_use]
    pub fn can_write(&self) -> bool {
        matches!(self.role, Role::Admin | Role::Clinician)
    }

    /// True if this caller may read records belonging to `patient_id`.
    #[must_use]
    pub fn can_read_patient(&self, patient_id: Uuid) -> bool {
        match self.role {
            Role::Admin | Role::Clinician => true,
            Role::Patient(own) => own == patient_id,
        }
    }

    /// If the caller is scoped to one patient, returns that `patient_id`.
    #[must_use]
    pub fn patient_scope(&self) -> Option<Uuid> {
        match self.role {
            Role::Patient(own) => Some(own),
            Role::Admin | Role::Clinician => None,
        }
    }

    /// Non-sensitive role label for audit logs.
    #[must_use]
    pub fn role_label(&self) -> &'static str {
        if !self.authenticated {
            return "dev-anonymous";
        }
        match self.role {
            Role::Admin => "admin",
            Role::Clinician => "clinician",
            Role::Patient(_) => "patient",
        }
    }
}

#[derive(Clone, Debug)]
struct TokenRecord {
    token: String,
    principal: AuthPrincipal,
}

/// Configured bearer-token directory.
#[derive(Clone, Debug)]
pub struct AuthConfig {
    enforced: bool,
    tokens: Arc<Vec<TokenRecord>>,
}

impl AuthConfig {
    /// Parse `API_AUTH_TOKENS` and enforce configuration in production-like environments.
    ///
    /// Token format (comma-separated):
    /// - `token:subject:clinician`
    /// - `token:subject:admin`
    /// - `token:subject:patient:<patient-uuid>`
    ///
    /// # Errors
    ///
    /// Fails if a token entry is malformed, or if a production-like environment
    /// (or `API_AUTH_REQUIRED=1`) has no configured tokens.
    pub fn from_env(environment: &Environment) -> Result<Self> {
        let raw = std::env::var("API_AUTH_TOKENS").unwrap_or_default();
        let setting = std::env::var("API_AUTH_REQUIRED").unwrap_or_default();
        let required = parse_required(&setting)? || environment.is_production_like();
        Self::parse(&raw, required)
    }

    /// Parse a token list directly (used by unit and integration tests).
    ///
    /// # Errors
    ///
    /// Fails if any token entry is malformed or if `required` is true with zero tokens.
    pub fn parse(raw: &str, required: bool) -> Result<Self> {
        let mut records = Vec::new();
        for entry in raw.split(',').map(str::trim).filter(|s| !s.is_empty()) {
            let parts: Vec<&str> = entry.split(':').collect();
            let (token, subject, role) = match parts.as_slice() {
                [t, s, "admin"] if !t.is_empty() && !s.is_empty() => (*t, *s, Role::Admin),
                [t, s, "clinician"] if !t.is_empty() && !s.is_empty() => (*t, *s, Role::Clinician),
                [t, s, "patient", pid] if !t.is_empty() && !s.is_empty() => {
                    let patient_id = Uuid::parse_str(pid).map_err(|_| {
                        Error::string("API_AUTH_TOKENS patient entry must end with a valid UUID")
                    })?;
                    (*t, *s, Role::Patient(patient_id))
                }
                _ => {
                    return Err(Error::string(
                        "API_AUTH_TOKENS entries must have form token:subject:clinician|admin or token:subject:patient:<uuid>",
                    ));
                }
            };
            records.push(TokenRecord {
                token: token.to_string(),
                principal: AuthPrincipal {
                    subject: subject.to_string(),
                    role,
                    authenticated: true,
                },
            });
        }

        if required && records.is_empty() {
            return Err(Error::string(
                "API_AUTH_TOKENS must be configured in production or when API_AUTH_REQUIRED=1",
            ));
        }

        let enforced = required || !records.is_empty();
        Ok(Self {
            enforced,
            tokens: Arc::new(records),
        })
    }

    /// True if bearer authentication is active.
    #[must_use]
    pub fn is_enforced(&self) -> bool {
        self.enforced
    }

    /// Verify a bearer token in constant time and return its principal.
    #[must_use]
    pub fn verify(&self, candidate: &str) -> Option<AuthPrincipal> {
        let mut matched = None;
        for record in self.tokens.iter() {
            if constant_time_eq(record.token.as_bytes(), candidate.as_bytes()) {
                matched = Some(record.principal.clone());
            }
        }
        matched
    }
}

/// Read `API_AUTH_REQUIRED`. A value that is not understood stops start-up,
/// rather than leaving authentication off.
fn parse_required(setting: &str) -> Result<bool> {
    match setting.trim().to_ascii_lowercase().as_str() {
        "1" | "true" | "yes" | "on" => Ok(true),
        "" | "0" | "false" | "no" | "off" => Ok(false),
        _ => Err(Error::string(
            "API_AUTH_REQUIRED must be one of 1, true, yes, on, 0, false, no or off",
        )),
    }
}

/// The longest request id that fits `audit_logs.request_id`.
const MAX_REQUEST_ID: usize = 128;

/// The caller's `x-request-id`, or a new one if theirs could not be stored.
fn request_id_from(value: Option<&HeaderValue>) -> String {
    let Some(value) = value else {
        return String::new();
    };
    match value.to_str() {
        Ok(id) if id.len() <= MAX_REQUEST_ID => id.to_string(),
        _ => Uuid::new_v4().to_string(),
    }
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    let len_diff = a.len() ^ b.len();
    let max_len = a.len().max(b.len());
    let mut diff = len_diff;
    for idx in 0..max_len {
        let x = *a.get(idx).unwrap_or(&0);
        let y = *b.get(idx).unwrap_or(&0);
        diff |= usize::from(x ^ y);
    }
    diff == 0
}

/// Build an RFC 9457 `403 Forbidden` error without disclosing clinical payloads.
#[must_use]
pub fn forbidden(detail: &str) -> Error {
    Error::CustomError(
        StatusCode::FORBIDDEN,
        ErrorDetail {
            code: Some("forbidden".to_string()),
            detail: Some(detail.to_string()),
            errors: None,
        },
    )
}

fn problem_response(status: StatusCode, code: &str, title: &str, detail: &str) -> Response {
    let body = serde_json::json!({
        "type": "about:blank",
        "title": title,
        "status": status.as_u16(),
        "detail": detail,
        "code": code,
    });
    let mut resp = (status, axum::Json(body)).into_response();
    resp.headers_mut().insert(
        header::CONTENT_TYPE,
        HeaderValue::from_static("application/problem+json"),
    );
    resp
}

fn is_public_path(path: &str) -> bool {
    path.starts_with("/_health/")
        || matches!(
            path,
            "/_health"
                | "/_ping"
                | "/health"
                | "/ready"
                | "/api/qrisk3-cardiovascular-disease-risk-score/openapi.yaml"
        )
}

/// Extract the authenticated principal from request extensions, defaulting to `local_dev`.
#[must_use]
pub fn principal_from_ext(ext: Option<axum::Extension<AuthPrincipal>>) -> AuthPrincipal {
    ext.map_or_else(AuthPrincipal::local_dev, |axum::Extension(p)| p)
}

/// Authentication, coarse method authorization, and append-only audit middleware.
pub async fn auth_and_audit_middleware(
    State(ctx): State<AppContext>,
    mut req: Request,
    next: Next,
) -> Response {
    let path = req.uri().path().to_string();
    let method = req.method().clone();
    let request_id = request_id_from(req.headers().get("x-request-id"));

    if is_public_path(&path) {
        return next.run(req).await;
    }

    let auth_cfg = ctx
        .shared_store
        .get_ref::<AuthConfig>()
        .map(|g| (*g).clone())
        .unwrap_or_else(|| AuthConfig {
            enforced: false,
            tokens: Arc::new(Vec::new()),
        });

    let principal = if auth_cfg.is_enforced() {
        let token = req
            .headers()
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .map(str::trim);
        match token.and_then(|t| auth_cfg.verify(t)) {
            Some(p) => p,
            None => {
                let (resource_type, resource_id) = parse_resource_from_path(&path);
                let resp = problem_response(
                    StatusCode::UNAUTHORIZED,
                    "unauthorized",
                    "Unauthorized",
                    "A valid bearer token is required to access this endpoint",
                );
                // Already refused: a failure to record it is logged by record_audit_event.
                let _ = record_audit_event(
                    &db(&ctx),
                    &AuditEntry {
                        request_id,
                        actor_subject: "anonymous".to_string(),
                        actor_role: "anonymous".to_string(),
                        http_method: method.as_str().to_string(),
                        route_path: path,
                        resource_type,
                        resource_id,
                        status_code: i32::from(StatusCode::UNAUTHORIZED.as_u16()),
                    },
                )
                .await;
                return resp;
            }
        }
    } else {
        AuthPrincipal::local_dev()
    };

    // Enforce read-only access for patient-scoped principals across all mutating methods.
    if !principal.can_write() && !matches!(method, Method::GET | Method::HEAD | Method::OPTIONS) {
        let (resource_type, resource_id) = parse_resource_from_path(&path);
        let resp = problem_response(
            StatusCode::FORBIDDEN,
            "forbidden",
            "Forbidden",
            "Patient principals are not authorized to modify clinical records",
        );
        let actor_role = principal.role_label().to_string();
        // Already refused: a failure to record it is logged by record_audit_event.
        let _ = record_audit_event(
            &db(&ctx),
            &AuditEntry {
                request_id,
                actor_subject: principal.subject,
                actor_role,
                http_method: method.as_str().to_string(),
                route_path: path,
                resource_type,
                resource_id,
                status_code: i32::from(StatusCode::FORBIDDEN.as_u16()),
            },
        )
        .await;
        return resp;
    }

    let audit_subject = principal.subject.clone();
    let audit_role = principal.role_label().to_string();
    req.extensions_mut().insert(principal);

    if !path.starts_with("/api/qrisk3-cardiovascular-disease-risk-score/") {
        return next.run(req).await;
    }
    let (resource_type, resource_id) = parse_resource_from_path(&path);
    let mut entry = AuditEntry {
        request_id,
        actor_subject: audit_subject,
        actor_role: audit_role,
        http_method: method.as_str().to_string(),
        route_path: path,
        resource_type,
        resource_id,
        status_code: 0,
    };
    // Fail closed: nothing is read or changed without a record of the attempt.
    if record_audit_event(&db(&ctx), &entry).await.is_err() {
        return problem_response(
            StatusCode::SERVICE_UNAVAILABLE,
            "audit_unavailable",
            "Service Unavailable",
            "The audit trail cannot be written, so the request was not carried out",
        );
    }
    let response = next.run(req).await;
    entry.status_code = i32::from(response.status().as_u16());
    // The work is done: the attempt row is the record if this one cannot be written.
    let _ = record_audit_event(&db(&ctx), &entry).await;
    response
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_clinician_and_patient_tokens_and_verifies_constant_time() {
        let pid = Uuid::new_v4();
        let cfg = AuthConfig::parse(
            &format!("tok-doc:dr-patel:clinician,tok-pt:pt-1:patient:{pid}"),
            true,
        )
        .unwrap();
        assert!(cfg.is_enforced());
        let doc = cfg.verify("tok-doc").expect("clinician token");
        assert!(doc.can_write());
        assert!(doc.can_read_patient(pid));
        let pt = cfg.verify("tok-pt").expect("patient token");
        assert!(!pt.can_write());
        assert!(pt.can_read_patient(pid));
        assert!(!pt.can_read_patient(Uuid::new_v4()));
        assert!(cfg.verify("wrong").is_none());
    }

    #[test]
    fn reads_every_spelling_of_required_and_rejects_the_rest() {
        for on in ["1", "true", "TRUE", "True", "yes", "on", " on "] {
            assert!(parse_required(on).unwrap(), "{on}");
        }
        for off in ["", "0", "false", "no", "off"] {
            assert!(!parse_required(off).unwrap(), "{off}");
        }
        assert!(parse_required("enabled").is_err());
    }

    #[test]
    fn replaces_a_request_id_that_cannot_be_stored() {
        let long = HeaderValue::from_str(&"a".repeat(200)).unwrap();
        assert_eq!(request_id_from(Some(&long)).len(), 36);
        let short = HeaderValue::from_static("abc-123");
        assert_eq!(request_id_from(Some(&short)), "abc-123");
        assert_eq!(request_id_from(None), "");
    }

    #[test]
    fn refuses_empty_tokens_when_required() {
        assert!(AuthConfig::parse("", true).is_err());
        assert!(!AuthConfig::parse("", false).unwrap().is_enforced());
    }
}
