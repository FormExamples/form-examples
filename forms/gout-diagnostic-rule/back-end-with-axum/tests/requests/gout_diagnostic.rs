#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use gout_diagnostic_rule::app::App;

#[tokio::test]
#[serial]
async fn can_get_gout_diagnostics() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/gout-diagnostic-rule/gout_diagnostics").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
