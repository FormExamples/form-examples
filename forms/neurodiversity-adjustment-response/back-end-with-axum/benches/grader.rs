//! Criterion benchmark of the pure grading engine: one `calculate_grade` over a blank
//! record, the path every new submission takes first. Run with `cargo bench`, or every
//! crate's with `bin/test-benchmarks`.

#![forbid(unsafe_code)]

use std::hint::black_box;

use criterion::{criterion_group, criterion_main, Criterion};
use neurodiversity_adjustment_response_axum_crate::engine::grader::calculate_grade;
use neurodiversity_adjustment_response_axum_crate::engine::types::NeurodiversityAdjustmentResponse;

fn grade_blank_record(c: &mut Criterion) {
    let record = NeurodiversityAdjustmentResponse::default();
    c.bench_function("calculate_grade/blank", |b| {
        b.iter(|| calculate_grade(black_box(&record)));
    });
}

criterion_group!(benches, grade_blank_record);
criterion_main!(benches);
