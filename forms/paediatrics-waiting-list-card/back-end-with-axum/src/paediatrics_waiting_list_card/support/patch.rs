//! JSON Merge Patch deserialization helpers (omitted = keep, `null` = clear).

use axa::{Error, error::ErrorDetail};
use axum::http::StatusCode;
use serde::{Deserialize, Deserializer};

/// Two-state merge-patch value for a non-nullable column.
///
/// - Omitted field -> `Missing` (keep the stored value).
/// - Present value -> `Set(T)` (replace the stored value).
/// - Explicit `null` -> rejected by `T::deserialize` (422 Unprocessable Entity).
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub enum PatchValue<T> {
    /// Field was omitted from the JSON object; keep the existing value.
    #[default]
    Missing,
    /// Field was provided with a concrete value; replace the existing value.
    Set(T),
}

impl<T> PatchValue<T> {
    /// Merge this patch field with the currently stored value.
    #[must_use]
    pub fn apply(self, current: T) -> T {
        match self {
            Self::Missing => current,
            Self::Set(value) => value,
        }
    }
}

impl<'de, T: Deserialize<'de>> Deserialize<'de> for PatchValue<T> {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        T::deserialize(deserializer).map(Self::Set)
    }
}

/// Three-state merge-patch value for a nullable column.
///
/// - Omitted field -> `Missing` (keep the stored value).
/// - Explicit `null` -> `Clear` (set the stored value to `None` / SQL `NULL`).
/// - Present value -> `Set(T)` (set the stored value to `Some(value)`).
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub enum PatchNullable<T> {
    /// Field was omitted from the JSON object; keep the existing value.
    #[default]
    Missing,
    /// Field was explicitly set to `null`; clear the stored value.
    Clear,
    /// Field was provided with a non-null value; replace the stored value.
    Set(T),
}

impl<T> PatchNullable<T> {
    /// Merge this patch field with the currently stored optional value.
    #[must_use]
    pub fn apply(self, current: Option<T>) -> Option<T> {
        match self {
            Self::Missing => current,
            Self::Clear => None,
            Self::Set(value) => Some(value),
        }
    }
}

impl<'de, T: Deserialize<'de>> Deserialize<'de> for PatchNullable<T> {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        match Option::<T>::deserialize(deserializer)? {
            Some(value) => Ok(Self::Set(value)),
            None => Ok(Self::Clear),
        }
    }
}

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

#[cfg(test)]
mod tests {
    use serde::Deserialize;

    use super::*;

    #[derive(Debug, Deserialize)]
    #[serde(rename_all = "camelCase")]
    struct SamplePatch {
        #[serde(default)]
        name: PatchValue<String>,
        #[serde(default)]
        email: PatchNullable<String>,
    }

    #[test]
    fn omitted_fields_keep_existing_values() {
        let p: SamplePatch = serde_json::from_str("{}").unwrap();
        assert_eq!(p.name.apply("Ada".to_string()), "Ada");
        assert_eq!(
            p.email.apply(Some("ada@example.org".to_string())),
            Some("ada@example.org".to_string())
        );
    }

    #[test]
    fn explicit_null_clears_nullable_field() {
        let p: SamplePatch = serde_json::from_str(r#"{"email": null}"#).unwrap();
        assert_eq!(p.name.apply("Ada".to_string()), "Ada");
        assert_eq!(p.email.apply(Some("ada@example.org".to_string())), None);
    }

    #[test]
    fn explicit_null_on_required_field_is_rejected() {
        let err = serde_json::from_str::<SamplePatch>(r#"{"name": null}"#);
        assert!(err.is_err());
    }
}
