#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use adult_safeguarding_referral::app::App;

#[tokio::test]
#[serial]
async fn can_get_adult_safeguarding_referral_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/adult-safeguarding-referral/adult_safeguarding_referral_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
