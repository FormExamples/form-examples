# News

Project news, release notes for readers rather than for `git log`, and the
information a journalist or an analyst needs to write about this project
accurately.

For the engineering-level record, see [`CHANGELOG.md`](CHANGELOG.md); for the
per-form record, each `forms/<slug>/CHANGELOG.md`.

## Latest

### 2027-01-01 — v3.2.0 fixes the findings of a forensic audit and reaches 496 forms

An [audit](docs/audits/2026-12-31.md) found that many of the newest calculators
gave a definite, often reassuring, result for input that was wrong or
dangerous, while every check passed. This release fixes those findings:

- **Scoring:** wrong and falsely reassuring results are corrected, and four
  scores no longer report "low" beside a danger sign. No clinician has reviewed
  the fixes; [`docs/clinical-review.md`](docs/clinical-review.md) lists what one
  must decide.
- **Input:** both front ends refuse a number outside its limits.
- **Back ends:** the QRISK3 audit trail is fixed, and concurrent updates are no
  longer lost.
- **Checks:** the engines are now also compared with cases worked from each
  published method, by an AI tool and not yet checked by a clinician.

These are examples, not for clinical use.

### 2026-12-30 — v3.1.0 reaches 99% coverage across all 380 scored forms and completes connected back-end and PQ-TLS verification

- **100% of scored forms at >=99% engine line coverage:** All 380 of 380 scored
  forms now reach >=99.0% line coverage on both HTML (99.8% average) and Svelte
  (99.8% average), alongside 983 single-cleared-answer checks across 70 forms
  (completing all 48 B10 audit candidates) and property-based scoring-engine
  verification across 9,500 trials (`bin/test-engine-properties`).
- **Back-end merge patch, provisional SQL columns, generated CRUD tests, and
  PQ-TLS verification:** Every SQL grade table now stores `provisional` and
  `missing_items` JSONB; all 383 Axum crates implement RFC 7396 JSON Merge
  Patch with separate OpenAPI `{Resource}`, `{Resource}Create`, and
  `{Resource}Patch` schemas; 2,308 generated CRUD tests cover 376 crates; and
  `bin/test-pq-tls` verifies real TLS 1.3 `X25519MLKEM768` (`0x11ec`)
  negotiation against PostgreSQL 19 in CI.
- **Public-demo privacy, clinical promotion gate, and QRISK3 connected
  workflow:** Public-demo Svelte forms on `formexamples.github.io` keep drafts
  in memory only (`bin/svelte-demo-in-memory`); QRISK3 pilots bearer-token
  auth, record-level authorization, append-only metadata-only `audit_logs`, and
  a connected dashboard API; `bin/test-clinical-promotion` enforces the
  nine-field clinical promotion gate; and the three publishable workplace
  crates on crates.io are bumped to `0.1.5`.

### 2026-12-27 — v3.0.4 keeps drafts separate and protects older answers

Opening another record now resets unanswered fields, and editing Apgar
answers clears the old report. Both front ends can read older name fields
in 143 forms. Dashboards identify sample records, and connected dashboards
show an empty list when the service returns no records.

Browser checks now compare the report people see with the expected results.
The Pages build checks that each linked form has a working set of files.

### 2026-12-26 — v3.0.3 completes cooldown-skipped dependency updates

- Re-pinned Lily Design System version files to `f8ece25ced` and updated `@lilydesignsystem/svelte-data-grid 0.12.2` across all 383 Svelte forms plus `@fontsource/inter 6.0.0` and `@fontsource/jetbrains-mono 6.0.0` on the public site, with scoped `minimumReleaseAgeExclude` entries so CI frozen installs pass without disabling pnpm's release-age check globally.
- Refreshed all 383 Rust back-end `Cargo.lock` files skipping publish-age cooldown (`serde-saphyr 3.2.0`, `proc-macro-error3 3.2.0`, `async-trait 0.1.94`, `proc-macro2 1.0.112`), bumped the three example workplace crates on crates.io to `0.1.3`, and recorded the remaining second-pass 2026-12-25 audit items in `tasks.md`.

### 2026-12-26 — v3.0.2 refreshes Lily themes and dependencies

- Re-pinned the Lily Design System HTML and Svelte specs and all 74 theme stylesheets to `c81634e021` across the HTML forms, Svelte forms, and public site.
- Updated `@lilydesignsystem/svelte-headless 0.24.0`, `svelte-record-editor 0.4.0`, `svelte-data-grid 0.12.1`, `html-headless 0.19.0`, `vite 8.4.6`, `taiki-e/install-action v2.91.10`, and MSRV `1.99`-compatible Rust lockfile dependencies across all 383 back-end crates, and bumped the three example workplace crates on crates.io to `0.1.2`.
- TypeScript remains on `6.0.3` across the site and fleet; `.github/dependabot.yml` now ignores TypeScript `>= 7.0.0` so Dependabot matches the fleet policy.

### 2026-12-26 — v3.0.1 fixes HTML form submission and contrast, and moves back ends to axa 0.31

- Fixed HTML required-field validation across 279 forms so the eight forms identified in the second pass of the 25 December audit (archived in git history) accept valid submissions, and added the 383-form HTML browser answer test (`bin/test-e2e --html`) alongside section-redraw fixes.
- Warning, error, banner, and step-pill text in the HTML forms now meets WCAG AA 4.5:1 contrast, and the Svelte record-list accessibility test waits for dialog transitions before measuring contrast.
- Upgraded all 383 Rust back-end crates to `axa 0.31` (`axa-test 0.22`, Rust `1.101.0`, MSRV `1.99`), cleaned unused licences from `deny.toml`, removed the stray `.claude/worktrees/icvp-build` gitlink entry, and bumped the three example workplace crates on crates.io to `0.1.1`.

### 2026-12-25 — v3.0.0 brings new name fields and more reliable reports

- **Before upgrading**, migrate clients and saved drafts for the 145 forms
  that ask for both parts of a name. The APIs now use `givenName` and
  `familyName`. The [migration guide](spec/person-names/index.md) explains
  how the database handles a single stored name. Older exports and drafts
  can lose name data if opened without conversion.
- Svelte questionnaires keep answers across reloads. Editing answers clears
  the old grade. Vaccination reports use the current answers, and blood
  reports retain both structured findings when both are present.
- [Explore 2,085 worked examples](https://formexamples.github.io/examples/)
  across 380 forms. Browser tests check answers and reports, and automated
  checks compare the two scoring engines. The examples remain unvalidated
  for clinical use. See [open review questions](docs/clinical-review.md).

### 2026-12-20 — v2.1.0: site search, Schema.org JSON-LD, Lily 74-theme sync, and `tikv-jemalloc-ctl`

- `formexamples.github.io` gained a per-locale static search index
  (`static/search/index.en.json` + `manifest.json`) and `/search/` route wired
  to Lily's `PickerBar`, plus Schema.org JSON-LD entity (`Organization`,
  `WebSite`/`SearchAction`, `SoftwareSourceCode`) and `FAQPage` markup.
- Re-pinned the Lily Design System snapshots and themes to `91880e7f9f` (74
  themes, 7 new) and upgraded all 383 Svelte front ends to
  `@lilydesignsystem/svelte-headless` `0.23.0` and
  `@lilydesignsystem/svelte-data-grid` `0.12.0` (`labels=` → `messages=` across
  all 339 dashboards), plus refreshed all 383 Axum `Cargo.lock` files.
- Replaced the six remaining `mimalloc` references on `musl` builds with
  `tikv-jemalloc-ctl` + `tikv-jemallocator` `0.8` and updated
  `bin/test-axum-project`.
- Harmonized top-level docs, `AGENTS.md` (34.9 KB), skills, and `llms.txt` /
  `llms.json` to `383` forms and deterministic (not clinically validated)
  scoring wording; fixed `bin/lily-svelte-status` (`PASS 383/383`).

### 2026-12-17 — v2.0.0: post-quantum key exchange, PostgreSQL 19, CC BY-SA 4.0

- Every Axum crate's TLS connection to PostgreSQL now offers the hybrid
  post-quantum key exchange `X25519MLKEM768` first (axa 0.26 on aws-lc-rs; no
  `ring`), with a cryptographic inventory in
  [`docs/post-quantum-cryptography.md`](docs/post-quantum-cryptography.md) that a
  CI gate keeps current.
- PostgreSQL 19: every form's migrations apply on 19.0, and CI runs on it.
- The licence is now CC BY-SA 4.0 or OGL-UK-3.0: commercial use is allowed.
- Every dependency is at its latest version, and the Svelte front ends use the Lily
  Design System's own form field, which reads a field's hint to a screen reader with
  the field. Four themes are new, two of them high-contrast (WCAG 2.2 AAA).
- Two audits were triaged into `tasks.md`; the first two items are clinical-output
  defects (QRISK3 recommendations, a FHIR export that reads a missing value as zero).

### 2026-11-05 — Back-ends move from Loco and SeaORM to Axum, axa, and sqlx

Every form's back-end now runs directly on Axum with the `axa` library and
hand-written SQL through sqlx, and each `back-end-with-loco` directory is now
`back-end-with-axum`.

The move also removed an authentication scaffold that nothing used, so the back-ends
have no access control and must sit behind a deployer's own. List routes now return
100 rows by default, as their published contract always said they could. The form
tables are otherwise unchanged.

### 2026-08-28 — GitHub Sponsors funding channel added

The project gained its first funding channel:
[GitHub Sponsors](https://github.com/sponsors/joelparkerhenderson), wired up
via [`.github/FUNDING.yml`](.github/FUNDING.yml) and described in
[`CONTRIBUTING.md`](CONTRIBUTING.md). It is a personal sponsorship of the sole
maintainer — the project still has no organization and no legal entity behind
it (see [`MAINTAINERS.md`](MAINTAINERS.md)), and this doesn't change that.
Open Collective, which would need one, is not set up.

### 2026-08-26 — v1.0.0, the first tagged release

The repository cut its first release. v1.0.0 marks the point where the
355-form fleet is uniformly built, every verify gate is green and
CI-enforced, the public-repo document set is complete, and the release
process itself is written down (GOVERNANCE.md). The version number is a
statement about the *repository-level* surface — the conventions, the
toolchain contracts, the per-form layout; individual forms keep their own
CHANGELOGs and versions. Release notes: the `[1.0.0]` section of
[CHANGELOG.md](CHANGELOG.md).

### 2026-08 — Repository documentation set completed

The repository gained the full set of public-repository documents: an
[AI statement](AI_STATEMENT.md) disclosing how AI tooling is used to build this
software and what it is not permitted to do, a [security policy](SECURITY.md),
a [governance](GOVERNANCE.md) document, a [maintainers](MAINTAINERS.md) roster
that is blunt about a bus factor of one, plus
[install](INSTALL.md), [comparisons](COMPARISONS.md), and
[benchmarks](BENCHMARKS.md).

### 2026-08 — Every back end moved to loco-rs 1.0.1

All 355 Rust back-end crates migrated from loco-rs 0.16 to 1.0.1 in a single
mechanical pass, including the `i32` → `i64` primary-key change that 1.0's
`BIGINT` keys require. Two schema-fidelity defects were closed at the same time:
column defaults and column nullability now match each form's `sql/`, its source
of truth, and both are guarded by drift detectors that fail CI rather than warn.

The nullability one is worth stating plainly, because it is the kind of bug a
uniform fleet either has everywhere or nowhere: Loco has no nullable-unique
column type, so nullable UNIQUE columns such as an NHS number had been forced to
`NOT NULL UNIQUE` — which admits exactly one row without the identifier, the
rest colliding on the empty string. Uniqueness is now expressed as an explicit
unique index.

### 2026-08 — Five new forms at full-stack depth

Cataract diagnostic evaluation, health screening questionnaire, hernia
diagnostic evaluation, hip replacement surgery evaluation, and knee replacement
surgery evaluation each shipped complete: spec, SQL schema, generated
representations, both front-ends, and a back-end crate.

## Earlier milestones

| When | What |
| --- | --- |
| 2026-07 | Route layouts settled for both stacks; the SQL apply gate landed; every HTML front-end converted to ES modules |
| 2026-06 | Every back end converged on one design — Loco + SeaORM + PostgreSQL, JSON API |
| 2026-05 | The Lily Design System contract rolled out across every front-end; `formexamples.com` went live |
| 2026-04 | The generator pipeline: SQL as the source of truth, everything else derived |
| 2026-03 | First commit |

## Project fact sheet

Figures below are measured from the repository, not estimated. They are current
as of 2027-01-01 and will drift. `bin/forms-as-kebab-case | wc -l` is the
authoritative count of forms at any commit.

| | |
| --- | --- |
| Forms | 496 |
| Per form | 1 SQL schema, 4 generated representations, 2 front-ends, 1 back-end crate |
| SQL migrations | 5,200 files |
| Generated representations | 3,215 XML + DTD pairs, 3,165 FHIR R5 resources, 3,165 Protocol Buffers schemas, and an OpenAPI 3.1 specification per entity |
| Front-ends | 496 HTML, 496 SvelteKit |
| Back-end crates | 496 (Rust, axum + axa + sqlx, JSON API) |
| Toolchain | 164 executable tools under `bin/`, most with a `--check` drift gate |
| Tracked files | 215,323 |
| Started | 2026-03-13 |
| Licence | CC BY-SA 4.0 or OGL-UK-3.0, at your choice — see [`LICENSE.md`](LICENSE.md) |

## Boilerplate

Short, for a paragraph at the end of an article:

> Form Examples is an open repository of several hundred medical and
> administrative forms, each published as a complete worked stack: a PostgreSQL
> schema, generated XML, FHIR R5, Protocol Buffers, and OpenAPI representations,
> two front-end implementations, and a Rust JSON API. It is maintained by Joel
> Parker Henderson and published under CC BY-SA 4.0 or OGL-UK-3.0 at
> [formexamples.com](https://formexamples.com).

## Accuracy notes for anyone writing about this

The project would rather be described precisely than favourably. Four points
that reporting tends to get wrong:

- **These are examples, not approved clinical instruments.** No form here has
  been clinically validated, trialled, or approved for use in care. Where a form
  implements a published score, the score's authors are the source and the
  implementation is this project's.
- **Nothing here holds patient data.** Every example, persona, and fixture is
  synthetic. This is a structural property of the repository, checkable against
  the tree.
- **No form calls an AI model at runtime.** The scoring engines are
  deterministic arithmetic. AI tooling is used to *build* the repository, which
  is disclosed in detail in [`AI_STATEMENT.md`](AI_STATEMENT.md).
- **It is one maintainer, not a team or a company.** See
  [`MAINTAINERS.md`](MAINTAINERS.md), which says so at some length.

## Contact

| For | Contact |
| --- | --- |
| Press and media enquiries | Joel Parker Henderson, <joel@joelparkerhenderson.com> |
| Security reports | <joel@joelparkerhenderson.com> — read [`SECURITY.md`](SECURITY.md) first, and do not open a public issue |
| Everything else | the issue tracker on [GitHub](https://github.com/FormExamples/form-examples) |

There is no press office and no embargo desk; enquiries go to the maintainer
directly, and a reply within a few days is the realistic expectation.

## Following along

- **GitHub** — <https://github.com/FormExamples/form-examples> (watch releases)
- **Codefloe mirror** — <https://codefloe.com/formexamples/form-examples>
- **GitLab mirror** — <https://gitlab.com/formexamples/form-examples>
- **Site** — <https://formexamples.com>
