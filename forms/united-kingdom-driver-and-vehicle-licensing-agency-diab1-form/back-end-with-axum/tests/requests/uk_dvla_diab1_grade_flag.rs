#[allow(unused_imports)]
use crate::{db, seed};
use axa_test::prelude::*;
use serial_test::serial;
use united_kingdom_driver_and_vehicle_licensing_agency_diab1_form::app::App;

#[tokio::test]
#[serial]
async fn can_get_uk_dvla_diab1_grade_flags() {
    request::<App, _, _>(|request, _ctx| async move {
        let res = request.get("/api/united-kingdom-driver-and-vehicle-licensing-agency-diab1-form/uk_dvla_diab1_grade_flags").await;
        assert_eq!(res.status_code(), 200);
        let content_type = res.headers().get("content-type").and_then(|v| v.to_str().ok()).unwrap_or("");
        assert!(content_type.contains("json"), "expected JSON, got {content_type:?}");
    }).await;
}
