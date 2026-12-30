#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use duke_criteria_for_infective_endocarditis::app::App;

#[tokio::test]
#[serial]
async fn can_get_duke_ie_criteria_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/duke-criteria-for-infective-endocarditis/duke_ie_criteria_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
