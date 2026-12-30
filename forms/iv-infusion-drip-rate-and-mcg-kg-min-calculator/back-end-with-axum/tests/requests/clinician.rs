#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use iv_infusion_drip_rate_and_mcg_kg_min_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_clinicians() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/iv-infusion-drip-rate-and-mcg-kg-min-calculator/clinicians").await;
        assert_eq!(res.status_code(), 200);
        // Assert the JSON list handler answered.
        let content_type = res
            .headers()
            .get("content-type")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        assert!(
            content_type.contains("json"),
            "expected JSON from the list handler, got content-type {content_type:?}"
        );
    })
    .await;
}
