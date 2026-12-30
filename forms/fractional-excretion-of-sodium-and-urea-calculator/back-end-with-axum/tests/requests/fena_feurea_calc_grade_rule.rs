#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use fractional_excretion_of_sodium_and_urea_calculator::app::App;

#[tokio::test]
#[serial]
async fn can_get_fena_feurea_calc_grade_rules() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/fractional-excretion-of-sodium-and-urea-calculator/fena_feurea_calc_grade_rules").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
