/// How often a PATCH is reapplied when another write to the row gets in first.
/// Each round lets at least one writer through.
pub const PATCH_ATTEMPTS: usize = 16;

/// A `409` for a row that kept changing while it was being patched.
#[must_use]
pub fn concurrent_write() -> Error {
    Error::CustomError(
        StatusCode::CONFLICT,
        ErrorDetail::new(
            "conflict",
            "The record is being changed by others. Try again",
        ),
    )
}
