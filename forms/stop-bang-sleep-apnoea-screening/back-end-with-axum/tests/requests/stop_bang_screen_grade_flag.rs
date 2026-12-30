#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use stop_bang_sleep_apnoea_screening::app::App;

#[tokio::test]
#[serial]
async fn can_get_stop_bang_screen_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/stop-bang-sleep-apnoea-screening/stop_bang_screen_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
