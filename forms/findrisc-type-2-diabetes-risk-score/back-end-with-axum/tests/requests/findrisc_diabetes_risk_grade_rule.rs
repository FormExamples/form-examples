#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use findrisc_type_2_diabetes_risk_score::app::App;

#[tokio::test]
#[serial]
async fn can_get_findrisc_diabetes_risk_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/findrisc-type-2-diabetes-risk-score/findrisc_diabetes_risk_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
