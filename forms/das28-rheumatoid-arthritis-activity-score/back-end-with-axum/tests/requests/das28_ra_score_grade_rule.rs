#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use das28_rheumatoid_arthritis_activity_score::app::App;

#[tokio::test]
#[serial]
async fn can_get_das28_ra_score_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/das28-rheumatoid-arthritis-activity-score/das28_ra_score_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
