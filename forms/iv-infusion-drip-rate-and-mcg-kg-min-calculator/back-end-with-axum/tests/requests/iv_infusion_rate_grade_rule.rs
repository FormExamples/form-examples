#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use iv_infusion_drip_rate_and_mcg_kg_min_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_iv_infusion_rate_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/iv-infusion-drip-rate-and-mcg-kg-min-calculator/iv_infusion_rate_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
