use basal_metabolic_rate_mifflin_st_jeor_calculator::app::App;
use axa_test::prelude::*;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn can_seed_bmr_mifflin_tdee_grade_rules() {
    let boot = boot_test::<App>().await.unwrap();
    crate::seed::<App>(&boot.app_context).await.unwrap();
}
