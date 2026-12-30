use pecarn_paediatric_head_injury_rule::app::App;
use axa_test::prelude::*;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn can_seed_pecarn_head_injury_rule_grade_flags() {
    let boot = boot_test::<App>().await.unwrap();
    crate::seed::<App>(&boot.app_context).await.unwrap();
}
