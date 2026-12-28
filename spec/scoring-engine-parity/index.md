# Scoring engine parity

Status: **implemented**, gated by `bin/test-engine-parity` and `bin/test-personas`.
Added from the
[2026-12-22 audit](../../docs/audits/2026-12-22.md), findings A1, A4 and A6.

A form's scoring engine exists in JavaScript (`front-end-with-html/js/`) and in
TypeScript (`front-end-with-svelte/src/lib/engine/`). A few forms also have one in
Rust. The same answers must produce the same grade in every engine a form has.

## Rules

1. **Same result.** For the same state and the same clock, every engine of a form
   returns the same scores, bands and statuses, the same rule IDs with the same
   points, and the same flag IDs with the same priorities.
2. **Same text.** Descriptions and suggested actions are identical, including
   punctuation. A difference in wording alone is a defect of low priority.
3. **Same interface.** The entry function has the same name and accepts the same
   state shape in every engine, so one persona runs unchanged in all of them.
   Time stamps such as `gradedAt` are ignored.
4. **The spec decides.** When engines disagree, `forms/<slug>/spec/index.md` says
   which is right. If it is silent, decide there first, then change the code.
5. **Personas pin what the page shows.** A persona's `expected` includes the flags
   that `form-app.js` displays. An empty flag list that the page fills in later is
   not an expected result.
6. **Every flag detector is exercised.** If a form has a flag detector, at least
   one persona makes it raise a flag.
7. **An instrument's name means its published method.** A form that reports a score
   under an instrument's name computes it by the published method, and has at least
   one reference case from a published source. Otherwise the form gives the score
   another name.

## The fleet on 2026-12-22, before the fixes

| Measure | Forms |
| --- | --- |
| Identical output for every persona | 271 |
| Different output | 71, of which 8 in substance |
| Not comparable (rule 3) | 35 |
| Not run: no personas, or no Svelte engine directory | 6 |
| Flags shown but not pinned (rule 5) | 6 |
| Detector never triggered by a persona (rule 6) | 5 |
| Crates with a Rust engine | 7 of 383 |

## Verification

- `bin/test-engine-parity [<slug>…]` grades each persona, the blank form and generated
  answers with both engines and compares the results. It covers rules 1 and 3, not
  wording (rule 2). `etc/engine-parity-baseline.tsv` lists the exceptions and may only
  shrink. It runs in CI beside `bin/test-personas`.
- `bin/test-personas` calls the flag detector when the page does (rule 5), and fails a
  form whose detector no persona triggers (rule 6).
- Rule 7 has no gate. A reviewer checks it.

### Comparing output fields

Compare the union of substantive result paths after adapting representations.
A missing score, status or band differs from a present one, even if its value
is null. Explicit per-form mappings document differences in presentation or
extra metadata. Empty rule and flag collections carry no IDs.
Compare coded `category`, `recommendation`, `action` and `interpretation`
fields, including absence and nested results. Only exclude
presentation strings with documented evidence. SQL compatibility and parity
share engine selection, input translation and deterministic cases. Count
successful grades on each side. An exception on a persona or blank is a
failure even when both sides throw.
