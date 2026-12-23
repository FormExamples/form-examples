//! Every integration test in one binary: Cargo links each `tests/*.rs` file as a
//! binary of its own, so one root that declares them all builds once and runs in one
//! process. bin/axum-tests-main keeps it so.

#![forbid(unsafe_code)]

mod db_commands;
mod engine;
mod pagination;
mod problem;
mod readiness;
mod soft_delete;
mod submit_names;
