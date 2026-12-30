#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use corrected_sodium_and_serum_osmolality_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_corrected_na_osm_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/corrected-sodium-and-serum-osmolality-calculator/corrected_na_osm_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
