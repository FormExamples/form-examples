//! Refuse text holding U+0000, which PostgreSQL cannot store.

use axa::{Error, error::ErrorDetail};
use axum::{
    body::{Body, to_bytes},
    extract::Request,
    http::{StatusCode, header::CONTENT_TYPE},
    middleware::Next,
    response::{IntoResponse, Response},
};
use serde_json::Value;

/// The largest body read here: axum's own default limit.
const BODY_MAX: usize = 2 * 1024 * 1024;

/// Answer `422` to a JSON body holding a NUL character, before it reaches the
/// database, which would answer `500`.
pub async fn refuse_nul(request: Request, next: Next) -> Response {
    let is_json = request
        .headers()
        .get(CONTENT_TYPE)
        .and_then(|value| value.to_str().ok())
        .is_some_and(|value| value.contains("json"));
    if !is_json {
        return next.run(request).await;
    }
    let (parts, body) = request.into_parts();
    let Ok(bytes) = to_bytes(body, BODY_MAX).await else {
        return StatusCode::PAYLOAD_TOO_LARGE.into_response();
    };
    if holds_nul(&bytes) {
        return Error::CustomError(
            StatusCode::UNPROCESSABLE_ENTITY,
            ErrorDetail::new("validation", "Text must not hold the NUL character"),
        )
        .into_response();
    }
    next.run(Request::from_parts(parts, Body::from(bytes)))
        .await
}

/// Whether a string or key anywhere in this JSON holds U+0000. JSON can only
/// write it as an escape, so a body without one is not parsed.
fn holds_nul(body: &[u8]) -> bool {
    body.windows(6).any(|window| window == br"\u0000")
        && serde_json::from_slice::<Value>(body).is_ok_and(|value| value_holds_nul(&value))
}

fn value_holds_nul(value: &Value) -> bool {
    match value {
        Value::String(text) => text.contains('\0'),
        Value::Array(items) => items.iter().any(value_holds_nul),
        Value::Object(map) => map
            .iter()
            .any(|(key, item)| key.contains('\0') || value_holds_nul(item)),
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::holds_nul;

    #[test]
    fn a_nul_escape_is_found_and_escaped_text_is_not() {
        assert!(holds_nul(br#"{"name":"a\u0000b"}"#));
        assert!(holds_nul(br#"{"list":[{"a\u0000":1}]}"#));
        assert!(!holds_nul(br#"{"name":"a\\u0000b"}"#));
        assert!(!holds_nul(br#"{"name":"ab"}"#));
    }
}
