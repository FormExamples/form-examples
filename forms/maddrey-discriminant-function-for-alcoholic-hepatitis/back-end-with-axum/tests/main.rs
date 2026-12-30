#![forbid(unsafe_code)]

mod models;
mod requests;
mod tasks;

use axa::{AppContext, Result};
use maddrey_discriminant_function_for_alcoholic_hepatitis::app::App;
pub use maddrey_discriminant_function_for_alcoholic_hepatitis::support::db;

/// Load the fixtures. `H` keeps the call shape `seed::<App>(ctx)`.
pub async fn seed<H>(ctx: &AppContext) -> Result<()> {
    App::seed(ctx).await
}
