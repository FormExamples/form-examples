use kidney_failure_risk_equation::app::App;
use axa_test::prelude::*;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn can_seed_kidney_failure_risk_grade_flags() {
    let boot = boot_test::<App>().await.unwrap();
    crate::seed::<App>(&boot.app_context).await.unwrap();
}
