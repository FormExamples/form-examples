//! Append-only, metadata-only audit trail and PHI-free structured logging.
//!
//! Records operational access metadata (`actor_subject`, `actor_role`,
//! `http_method`, `route_path`, `resource_type`, `resource_id`, `status_code`)
//! without ever persisting or logging request bodies, response bodies, query
//! strings, or clinical field values.

use sqlx::PgPool;
use uuid::Uuid;

/// Operational metadata written to `audit_logs` and emitted via `tracing`.
#[derive(Clone, Debug)]
pub struct AuditEntry {
    /// Request correlation identifier, if supplied by middleware or caller.
    pub request_id: String,
    /// Authenticated subject (`anonymous` when unauthenticated).
    pub actor_subject: String,
    /// Role label (`admin`, `clinician`, `patient`, `dev-anonymous`, `anonymous`).
    pub actor_role: String,
    /// HTTP verb (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`, ...).
    pub http_method: String,
    /// Path component only (query parameters deliberately excluded).
    pub route_path: String,
    /// Parsed resource segment (e.g. `patients`, `dashboard`).
    pub resource_type: String,
    /// Parsed resource UUID, when present in the path.
    pub resource_id: Option<Uuid>,
    /// HTTP response status code; 0 marks the attempt, written before the work.
    pub status_code: i32,
}

/// Extract `(resource_type, resource_id)` from a QRISK3 API path without inspecting query params.
#[must_use]
pub fn parse_resource_from_path(path: &str) -> (String, Option<Uuid>) {
    let trimmed = path
        .strip_prefix("/api/qrisk3-cardiovascular-disease-risk-score/")
        .unwrap_or(path)
        .trim_matches('/');
    let mut parts = trimmed.split('/');
    let resource_type = parts.next().unwrap_or_default().to_string();
    let resource_id = parts.find_map(|seg| Uuid::parse_str(seg).ok());
    (resource_type, resource_id)
}

/// Persist an audit event to `audit_logs` and emit a PHI-free structured trace event.
///
/// # Errors
///
/// Fails, after logging it, when the row cannot be written. A caller that has
/// not yet done the work must then refuse it.
pub async fn record_audit_event(pool: &PgPool, entry: &AuditEntry) -> Result<(), sqlx::Error> {
    tracing::info!(
        target: "qrisk3_audit",
        request_id = %entry.request_id,
        actor_subject = %entry.actor_subject,
        actor_role = %entry.actor_role,
        http_method = %entry.http_method,
        route_path = %entry.route_path,
        resource_type = %entry.resource_type,
        resource_id = ?entry.resource_id,
        status_code = entry.status_code,
        "api_access"
    );

    sqlx::query(
        "INSERT INTO audit_logs (request_id, actor_subject, actor_role, http_method, \
         route_path, resource_type, resource_id, status_code) \
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
    )
    .bind(&entry.request_id)
    .bind(&entry.actor_subject)
    .bind(&entry.actor_role)
    .bind(&entry.http_method)
    .bind(&entry.route_path)
    .bind(&entry.resource_type)
    .bind(entry.resource_id)
    .bind(entry.status_code)
    .execute(pool)
    .await
    .inspect_err(|err| {
        tracing::error!(target: "qrisk3_audit", error = %err, "audit_log_insert_failed");
    })?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_resource_and_uuid_without_query_string() {
        let id = Uuid::new_v4();
        let (res, parsed) = parse_resource_from_path(&format!(
            "/api/qrisk3-cardiovascular-disease-risk-score/patients/{id}"
        ));
        assert_eq!(res, "patients");
        assert_eq!(parsed, Some(id));
    }

    #[test]
    fn parses_dashboard_collection_without_uuid() {
        let (res, parsed) = parse_resource_from_path(
            "/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments",
        );
        assert_eq!(res, "dashboard");
        assert_eq!(parsed, None);
    }
}
