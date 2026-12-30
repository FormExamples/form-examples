#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use waist_to_height_and_waist_to_hip_ratio_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_whtr_whr_calc_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/waist-to-height-and-waist-to-hip-ratio-calculator/whtr_whr_calc_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
