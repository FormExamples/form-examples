#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use who_5_well_being_index::app::App;

#[tokio::test]
#[serial]
async fn can_get_who5_wellbeing_index_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/who-5-well-being-index/who5_wellbeing_index_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
