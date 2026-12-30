#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use fib_4_index_for_liver_fibrosis::app::App;

#[tokio::test]
#[serial]
async fn can_get_fib4_liver_fibrosis_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/fib-4-index-for-liver-fibrosis/fib4_liver_fibrosis_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
