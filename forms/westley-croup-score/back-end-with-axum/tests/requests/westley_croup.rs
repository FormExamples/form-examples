#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use westley_croup_score::app::App;

#[tokio::test]
#[serial]
async fn can_get_westley_croups() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/westley-croup-score/westley_croups").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
