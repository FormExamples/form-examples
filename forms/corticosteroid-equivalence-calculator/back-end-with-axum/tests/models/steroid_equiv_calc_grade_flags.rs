use corticosteroid_equivalence_calculator::app::App;
use axa_test::prelude::*;
use serial_test::serial;

#[tokio::test]
#[serial]
async fn can_seed_steroid_equiv_calc_grade_flags() {
    let boot = boot_test::<App>().await.unwrap();
    crate::seed::<App>(&boot.app_context).await.unwrap();
}
