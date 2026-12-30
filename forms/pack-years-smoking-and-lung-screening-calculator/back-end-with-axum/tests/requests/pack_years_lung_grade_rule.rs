#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use pack_years_smoking_and_lung_screening_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_pack_years_lung_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/pack-years-smoking-and-lung-screening-calculator/pack_years_lung_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
