use flacc_paediatric_pain_scale::app::App;
use axa_test::prelude::*;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn can_seed_flacc_pain_scale_grades() {
    let boot = boot_test::<App>().await.unwrap();
    crate::seed::<App>(&boot.app_context).await.unwrap();
}
