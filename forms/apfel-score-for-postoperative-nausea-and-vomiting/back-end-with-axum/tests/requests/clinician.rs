#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use apfel_score_for_postoperative_nausea_and_vomiting::app::App;

#[tokio::test]
#[serial]
async fn can_get_clinicians() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/apfel-score-for-postoperative-nausea-and-vomiting/clinicians").await;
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
