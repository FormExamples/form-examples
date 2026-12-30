# Test coverage

Status: **implemented** for the engines by `bin/test-engine-coverage` (all 380 of
380 scored forms at >=99.0% on both HTML and Svelte). Added from the 2026-12-22
audit (archived in git history), findings A8 and A9.

## Rules

1. **Scoring logic targets 99% line coverage in every form**, in both the HTML and
   the Svelte engine. Scoring logic means the grader, rule and flag modules. Type
   definitions, labels and formatting helpers are reported but have no target.
2. **Axum crates target 99% line coverage of `controllers/` and `models/`.** Most of
   this code is generated, so the tests are generated too.
3. **Coverage may not fall.** Each form's figure is recorded in a baseline, and CI
   fails when a form drops below it. New forms start at the target.
4. **Coverage counts only with assertions.** A persona or test that runs code without
   checking the result does not count towards the target. The mutation score
   (`bin/mutation-test-engines`) is the check on this, and every form with a scoring
   engine has a row in `etc/mutation-baseline.tsv`.
5. **Code that cannot be reached is removed**, not excluded. An exclusion needs a
   reason beside it.

## The fleet on 2026-12-22

| Code | Line coverage | Forms at 99% or more |
| --- | --- | --- |
| HTML engines, by personas | 79.7% (83.4% on 2026-12-23) | 32 of 378 (45 of 379) |
| Svelte engines, by Vitest | 90.2% | 69 of 379 |
| Svelte engines, by personas | 86.7% on 2026-12-23 | 49 of 380 |
| Axum crates | 46.9% and 43.0% (two sampled) | not measured |
| Mutation score, HTML engines | 57.5% on 2026-12-23 (52.6% at the audit) | 2 of 356 at the audit |

## Verification

- `bin/test-engine-coverage [--check-baseline|--update-baseline] [<slug>…]` measures
  both engines and applies rule 3. It counts the lines the example cases run, because
  those results are checked: `bin/test-personas` checks the HTML engine and
  `bin/test-engine-parity` the Svelte one. Vitest is not counted. The figures are in
  `etc/engine-coverage-baseline.tsv`.

To build:

- `bin/test-coverage` (exists) measures the crates. It must find the LLVM tools by
  itself, or stop with a clear message before it builds.
- A nightly CI job runs crate coverage on a sample of forms, changing each night.

### Measurement failures

A scored form without a measurement fails the gate, including a new form
without personas. Only documented engine-less exceptions may be unmeasured.
A failed child check invalidates its coverage even if it wrote a file.
Measure decision helpers wherever they live. Keep DOM rendering and empty
state factories separate from scoring. The HTML `draw-sections.js` helper
updates the DOM and keyboard focus. Exercise it through the browser answer
tests and report its coverage separately from scoring logic.
The mutation gate must also skip the DOM-only `draw-sections.js`, the
`wizard.js` form controller and `dashboard.js` table controllers. Mutate
their imported scoring modules directly. Changes to navigation or draft
storage should have no effect on how well personas detect scoring changes.

A form may add synchronous assertions in `examples/engine-checks.cjs`
for public helpers, individual flag triggers and scoring boundaries. Start
each case from a named persona and check explicit expected results independent
of `--update`. Include the adjacent non-triggering value for numeric cut-offs.
The HTML persona check and the Svelte parity check run these against the
loaded engine and a copy of the personas. Count them only when they pass.
