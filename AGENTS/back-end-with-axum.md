# Back-end with Rust Axum

Server-side Rust JSON API built directly on [Axum](https://docs.rs/axum),
[axa](https://crates.io/crates/axa), and [sqlx](https://docs.rs/sqlx). There is
**no HTML rendering layer**: no templates, no HTMX, no Alpine.js, no Lily
Design System, no CSS, no static assets. The crate is a pure back-end that
exposes JSON endpoints consumed by the separate `front-end-*-with-html/` and
`front-end-*-with-svelte/` subprojects. The contract each form's back-end must
satisfy is documented in the per-form `forms/<slug>/spec/index.md`; the
system-wide back-end rules live in [`../spec.md`](../spec.md) §6.

Slug: back-end-with-axum

- Search pattern: `forms/*/back-end-with-axum`

## Technology stack

| Component | Version | Purpose |
| --- | --- | --- |
| [Rust](https://rust-lang.org/) | 1.99+ | Systems programming language |
| [axum](https://crates.io/crates/axum) | 0.8 | Web application framework |
| [axa](https://crates.io/crates/axa) | 0.31 | Routes, middleware, errors, configuration, command line, job queue, test helpers |
| [axa-postgres-sqlx](https://crates.io/crates/axa-postgres-sqlx) | 0.2 | Pooling, migrations, and test resets, as `axa::postgres_sqlx` |
| [axa-problem](https://crates.io/crates/axa-problem) | 0.2 | RFC 9457 error responses, as `axa::problem` |
| [sqlx](https://crates.io/crates/sqlx) | 0.9 | Hand-written SQL against PostgreSQL |
| [PostgreSQL](https://www.postgresql.org/) | 19 | Database server |
| [serde](https://serde.rs/) | 1.x | Serialization with `rename_all = "camelCase"` |
| [uuid](https://crates.io/crates/uuid) | 1.x | UUIDv4 primary keys |
| [tokio](https://tokio.rs/) | 1.x | Async runtime |
| [jiff](https://crates.io/crates/jiff) + [jiff-sqlx](https://crates.io/crates/jiff-sqlx) | 1 | Dates, times and timestamps; `jiff-sqlx` wraps them for sqlx Postgres and serde, since sqlx has no jiff feature. `Date`, `Time` and `DateTimeWithTimeZone` in `support/prelude.rs` alias the wrappers; call `.to_jiff()` to format or compute |
| [validator](https://crates.io/crates/validator) | 0.21 | Model validation |

## Crate layout

Route layout: all crate source lives under `src/<form_snake_case>/`; the crate
root stays at `back-end-with-axum/`.

```txt
back-end-with-axum/
  Cargo.toml                  # [lib] and [[bin]] paths point into src/<form_snake_case>/
  deny.toml                   # Generated cargo-deny policy
  migrations/                 # Plain SQL: <version>_<name>.up.sql and .down.sql
  src/
    <form_snake_case>/
      bin/main.rs             # Parses the command line and calls App::run
      lib.rs                  # Crate root
      app.rs                  # Configuration, routes, workers, tasks, command line, test boot
      controllers/            # axum handlers per resource (JSON in, JSON out)
      engine/                 # Pure scoring / grading engine, where the form has one
      fixtures/               # YAML seed data
      models/                 # One struct and its SQL per table
      support/                # What axa leaves to each service (see below)
      views/                  # JSON response shapes
      workers/                # Background jobs
  tests/                      # Integration tests for the engine and JSON API
```

There is no `config/`, no `migration/` crate, no `templates/`, and no `assets/`.

### The support module

`src/<form_snake_case>/support/` holds what `axa` deliberately leaves to each
service, and it is identical in every crate, apart from rustfmt import order in
edition 2024 crates:

| File | Provides |
| --- | --- |
| `mod.rs` | `db(&ctx)`, the pool from `ctx.db`; `PAGE_LIMITS`, `cursor_key` and `cursor_page`; the rate limit; `yaml` |
| `model.rs` | `ModelError` and its HTTP mapping |
| `validation.rs` | The `422` answer that names the field a request got wrong |
| `seed.rs` | Loading a YAML fixture into a table |
| `prelude.rs` | Common imports for handlers and models |

Change these by editing `bin/back-end-with-axum/migrate-from-loco/support/` and
copying the result to every crate, so the copies stay identical.

## Back-end pattern

Each SQL table has a migration, a `models/<table>.rs` holding one `Model` struct
that derives `sqlx::FromRow`, and a RESTful controller. SQL is written by hand
and is plain to read:

```rust
impl Params {
    /// Insert a row.
    async fn insert(&self, db: &PgPool) -> sqlx::Result<Model> {
        sqlx::query_as("INSERT INTO clinicians (name) VALUES ($1) RETURNING *")
            .bind(&self.name)
            .fetch_one(db)
            .await
    }
}
```

Queries are checked at runtime by the test suite, not at compile time, so a build
needs no database. `UPDATE` statements set `updated_at = now()` themselves.

The database enforces the CHECK constraints from `sql/`, through the migration
`20261107600000_check_constraints` that `bin/axum-check-constraints` writes, and the
`VARCHAR(n)` lengths, through `20261107700000_length_constraints`. Each is
`NOT VALID`, so new writes are checked and rows already stored are not; run `ALTER
TABLE ... VALIDATE CONSTRAINT` once old rows are fixed. A migration already written is
never edited: when `sql/` changes, `bin/axum-sql-constraints` and `bin/axum-sql-columns`
write the difference as new ones. `build.rs` makes Cargo rebuild
when `migrations/` changes, because `sqlx::migrate!` embeds the files at compile time.

## JSON API contract

Handlers take `State(ctx): State<AppContext>` and reach the database through
`db(&ctx)`. Bodies are `application/json` with camelCase keys. Routes are
declared with `axa::routes::Routes` and collected in `App::routes`.

Every failed request answers RFC 9457 `application/problem+json`, whichever layer
failed it: `axa::Error`, an extractor, an unknown route, a wrong method, an oversized
body, a panic, or a timeout. `axa` writes all of these itself, so a handler keeps
returning `axa::Result`. Return an `Error` rather than a `(StatusCode, "why")` pair,
whose text would be dropped.

```json
{"type": "about:blank", "title": "Bad Request", "status": 400, "detail": "offset 100001 exceeds the maximum of 100000", "code": "bad_request"}
```

`detail` carries the text of `Error::BadRequest` and `Error::CustomError`, so treat
that text as public. `support/prelude.rs` exports `axa::extract::{Json, Path, Query}`
in place of Axum's, so a refused request says what was wrong and quotes nothing. A
violated unique or foreign key constraint answers `409`, a violated CHECK or NOT NULL
constraint answers `422` (axa 0.6.2 and later), and a `500` has no `detail`.
Health routes under `/_` keep their own bodies.

List routes take `OriginalUri(uri): OriginalUri`, and use `cursor_page(&ctx, &uri)?`,
`page.bounds()` in the model, and `page.respond(rows)`. `PAGE_LIMITS`, `cursor_key`
and `cursor_page` are in `support/mod.rs`, and `App::context` stores the key in
`ctx.shared_store`. A list answers a bare array, never an `{items, total}` envelope,
and there is no total.

`App::router` limits each client to `RATE_LIMIT_REQUESTS` (600) in each
`RATE_LIMIT_WINDOW_SECONDS` (60), both in `support/mod.rs`, with
`axa::ratelimit::by_client`. The layer goes on the routes before
`axa::middleware::apply`, so it runs inside the standard stack, after the client's
address is worked out. Past the limit a client gets a `429` problem with
`Retry-After` and the `RateLimit-*` headers. `/_health/live`, `/_health/ready`, and
`/_health/startup` are never limited. Each process counts for itself, and behind a proxy
`TRUSTED_PROXIES` must list it.

## Commands

```sh
cargo run -- start            # Start the server (default port 5150)
cargo run -- start --all      # Start the server and the job worker
cargo build                   # Development build
cargo test                    # Run all tests (needs PostgreSQL)
cargo clippy --all-targets    # Lint checks
cargo fmt                     # Format code

# Migrations (from the crate root)
cargo run -- db migrate       # Apply pending migrations
cargo run -- db down          # Revert the newest migration
cargo run -- db status        # Show which migrations have run
AXA_DESTROY_DATA=true cargo run -- db reset   # Drop everything and migrate again
cargo run -- task seed        # Load the fixtures (development and test only)
```

## Configuration

Settings come from the environment, with defaults in `defaults()` in `app.rs`:

- `APP_ENV` — `development`, `test`, or `production`
- `PORT`, `BINDING`, `HOST` — where to listen (default port 5150)
- `DB_URL` — PostgreSQL connection string. Required in production
- `DB_MIN_CONNECTIONS`, `DB_MAX_CONNECTIONS`, `DB_CONNECT_TIMEOUT`, `DB_IDLE_TIMEOUT`
- `CORS_ALLOWED_ORIGINS` — off in production until origins are listed
- `LOG_LEVEL`, `LOG_FORMAT`, `LOG_FILTER`
- `WORKER_MODE`
- `SHUTDOWN_TIMEOUT_SECONDS` — how long requests and jobs get to finish (default 25)
- `CURSOR_KEY` — the secret, at least 32 bytes, that signs list cursors; the same on every
  replica, and required where the environment is production-like
- `TRUSTED_PROXIES` — the proxies whose `X-Forwarded-For` is believed, so that the rate
  limit counts each client rather than the proxy

## Access control

The crates have no authentication and no authorization, so every route is open to
whoever can reach it. There is no `users` table. Put the API behind your own
access control before it holds real data.

## Lists

A list route takes `?limit=` (default 100, largest 1000) and an opaque `?cursor=`,
through axa's `cursor-pagination`. While more rows follow, the response carries
`Link: <...>; rel="next"`, and a client reads every page by following it. There is no
total and no `?offset=`: a total would count rows a caller may not be allowed to see.
A cursor is signed with HMAC-SHA256 over its position, the path and every filter, so
a caller cannot forge one, edit one, or carry it to another list or filter. A bad
cursor, or a `limit` that is zero, not a number, or over 1000, answers `422`; a limit
is refused, never clamped. Rows come back in a stable order.

The key is `CURSOR_KEY`, at least 32 bytes, and every replica must share it. A
production-like environment refuses to start without it. Development and test fall
back to a public key in the source. Changing the key invalidates the cursors already
handed out, which then answer `422`.

## Destructive commands

`db down`, `db reset`, and `db truncate` are refused on the command line unless the
process runs in development or test and `AXA_DESTROY_DATA` is `true`. `axa::cli::parse`
refuses them before the service runs anything, and `--environment` cannot lift it.
`App::db` refuses them in production as well, for a call that arrives any other way.
`task seed` is development only: outside development and test it is refused, so
fixtures cannot reach real records.

## Background queue

Jobs run on axa's Postgres queue (`FOR UPDATE SKIP LOCKED`), in the `axa_queue`
table, created on connect. `start` alone runs only the server; use `start --all`
or `start --worker` to run jobs. Delivery is at least once.

## Database

The default URL is `postgres://postgres:postgres@localhost:5432/<form_snake_case>_<env>`,
axa's local default, so a local setup needs a `postgres` role with that password.
Run `forms/<slug>/back-end-with-axum-setup` to create the three databases and apply
the migrations. Run `cargo run -- check` to print the effective settings, with
secrets redacted, without connecting to anything.

`/_health/ready` answers 503 and names what failed when the database or the queue
stops answering, and from the moment shutdown begins; each crate adds the database
check in `App::context`. `/_health/live` only says the process is up, and
`/_health/startup` passes once the database has answered. The old `/_ping`,
`/_health`, and `/_readiness` answer 404 since axa 0.11.

For database naming, always use the full form name, never use an abbreviation or
truncation.

## Supply-chain policy (cargo-deny)

Every crate carries a `deny.toml` generated by `bin/generate-axum-deny-config.py`
(`--check` is the CI drift detector). One policy applies verbatim across the
corpus; a documented ignore entry with a reason covers each unfixable transitive
advisory.

```sh
cd back-end-with-axum && cargo deny --all-features check
```

## Cargo.lock is tracked

Every crate's `Cargo.lock` is committed, because each is a binary crate. See
[`../spec/cargo-lock-tracking.md`](../spec/cargo-lock-tracking.md).

## Fleet-wide maintenance tools

- `bin/generate-axum-deny-config.py [--check] [<slug>…]` — write each crate's `deny.toml`
- `bin/axum-forbid-unsafe [--check] [--dry-run] [--verbose] [--all|<slug>…]` — add `#![forbid(unsafe_code)]` to each crate root
- `bin/axum-msrv-set --msrv <version> [--check] [--dry-run] [--all|<slug>…]` — set the Rust MSRV fleet-wide
- `bin/axum-axa-upgrade [--check] [--root <dir>] [--all|<slug>…]` — move crates from axa 0.5 to 0.6, whose errors are RFC 9457 problems, and check they stay there
- `bin/axum-axa-adopt [--check] [--root <dir>] [--all|<slug>…]` — take up axa 0.6's per-client rate limit and development-only `seed` task; `--check` also fails a list that skips `Page::respond`
- `bin/axum-axa-0-7 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.6 to 0.7: the `offset-pagination` feature and the `axa::offset_pagination` path, the new names of `pagination`, and `cargo update -p axa`
- `bin/axum-axa-0-8 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.7 to 0.8: the axa line, and `cargo update -p axa -p axa-cursor-pagination`, so nothing else in the lock moves. No source changes; only the unused `outbox` feature breaks
- `bin/axum-axa-0-9 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.8 to 0.9: the axa line, and `cargo update -p axa -p axa-worker`. No source changes: what 0.9 breaks (offset paging, idempotency's `lease`, the queue's `cancel` and `retry`) is unused here
- `bin/axum-axa-0-10 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.9 to 0.10: the axa line, the `testing` dev-dependency becomes `axa-test = "0.1"`, tests import `axa_test::prelude` (0.9's `axa::prelude` re-exported the test helpers; 0.10's does not), and `cargo update -p axa`. The 13 renamed subcrates (axa-worker is now axa-postgres-job-queue) are not direct dependencies here
- `bin/axum-axa-0-11 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.10 to 0.11: the axa and axa-test lines, the readiness test onto `/_health/ready`, each crate's inert CI onto `DB_URL`, and `cargo update -p axa -p axa-test`. Set `DB_URL` (not `DATABASE_URL`) and move probes to `/_health/live` and `/_health/ready` before deploying; see axa's help/upgrading-to-0.11
- `bin/axum-axa-0-12 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.11 to 0.12, which only renames for a Postgres service: the `sqlx` feature is `postgres-sqlx`, `axa::sqlx` is `axa::postgres_sqlx` (also inside each `app.rs`'s `use axa::{…}` block, kept in order), axa-test is 0.3, and `cargo update -p axa -p axa-test`
- `bin/axum-axa-0-13 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.12 to 0.13: the axa and axa-test 0.4 lines, and `cargo update -p axa -p axa-test` (run with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`, since 0.13.0 was under the 3-day minimum publish age until 2026-11-17). No source change was needed
- `bin/axum-axa-0-14 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.13 to 0.14: the axa and axa-test 0.5 lines, and `cargo update -p axa -p axa-test` (with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`, since 0.14.0 was hours old and under the minimum publish age). No source change was needed
- `bin/axum-axa-0-16 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.14 to 0.16 (0.15 skipped): axa-test 0.7, the `Command::Health` arm in each `app.rs` (`run` answers `axa::cli::health` before connecting, and the later `match` lists it beside `Check`), and `cargo update -p axa -p axa-test` (with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`, since both were hours old). Run `service health [--ready]` in an image with no `curl`; see axa's help/upgrading-to-0.16
- `bin/axum-axa-0-19 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.16 to 0.19 (0.17 and 0.18 passed through): axa 0.19, axa-test 0.10, and `cargo update -p axa -p axa-test` (with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`, since all were hours old). 0.19 moves the job queues' times from chrono to jiff and drops sqlx's `chrono` feature from axa; no crate passes a time to the queue. See axa's help/upgrading-to-0.17, -0.18 and -0.19
- `bin/axum-axa-0-20 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.19 to 0.20: axa-test 0.11 and `cargo update -p axa -p axa-test` (with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow`, since both were hours old). Zstd is now an opt-in axa `zstd` feature; no crate uses it. See axa's help/upgrading-to-0.20
- `bin/axum-axa-0-26 [--check] [--no-lock] [--root <dir>] [--all|<slug>…]` — move from axa 0.20 to 0.26 and off `ring`, per `spec/post-quantum-cryptography/`: axa 0.26 with its `post-quantum-cryptography` feature (TLS 1.3 prefers the hybrid `X25519MLKEM768`), axa-test 0.17, and sqlx `tls-rustls-aws-lc-rs` in place of `tls-rustls-ring-webpki`; `cargo update -p axa -p axa-test`. `deny.toml` bans `ring`. The 0.21–0.26 guides need only the versions for these crates; aws-lc-rs needs a C compiler. See axa's help/upgrading-to-0.26 and help/post-quantum-cryptography
- `bin/axum-axa-0-31 [--check] [--no-lock] [--jobs N] [--root <dir>] [--all|<slug>…]` — move from axa 0.27 to 0.31 (0.28–0.30 passed through): axa 0.31, axa-test 0.22, and `cargo update -p axa -p axa-test` (with `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow` to skip the publish-age cooldown). Minimum Rust is 1.99 since axa 0.30; see axa's help/upgrading-to-0.28 through -0.31
- `bin/axum-tests-main [--check] [--all|<slug>…]` — one integration-test binary per crate, for build speed: `tests/mod.rs` becomes `tests/main.rs`, a crate with several top-level `tests/*.rs` gets a `tests/main.rs` declaring each as a module, and `Cargo.toml` gets `autotests = false` and one `[[test]] name = "main"`. Tests that share the database carry `#[serial]`
- `bin/axum-chrono-to-jiff [--check] [--no-lock] [--all|<slug>…]` — move every crate from chrono to jiff: `jiff` and `jiff-sqlx` in `Cargo.toml` (and no sqlx `chrono` feature), the `support/prelude.rs` aliases, the few direct chrono uses, then `cargo metadata` for the lock. Timestamps serialize with a `Z` suffix rather than `+00:00`. `--check` is the CI drift detector
- `bin/axum-cursor-pagination [--check] [--root <dir>] [--all|<slug>…]` — page every generated list by signed cursor instead of offset: `cursor_key` and `cursor_page` in `support/`, lists read the URI, models drop their `COUNT(*)`, tests follow `Link`; `--check` also names a hand-written list still paging by offset
- `bin/axum-check-constraints [--check] [--root <dir>] [--all|<slug>…]` — migrate every `sql/` CHECK constraint the crate's tables can hold, `NOT VALID`, and write the `build.rs` that rebuilds when `migrations/` changes. Written once: a database may have run the migrations, so later changes to `sql/` go through `bin/axum-sql-constraints`
- `bin/axum-sql-constraints [--check] [--stamp <14 digits>] [--word <slug>:<table>.<column>:<old>=<new>] [--rename <slug>:<table>.<old>=<new>] [--root <dir>] [--all|<slug>…]` — after a change to `sql/`, write one new migration per crate with the difference: CHECKs and lengths (`NOT VALID`), `NOT NULL`, defaults and renamed columns, and updates of stored words that a CHECK no longer lists. Also makes newly nullable `Model` and `Params` fields `Option`. Refuses a dropped word with no successor, and a column that becomes `NOT NULL`. Never edits a migration already written. Run it before `bin/axum-sql-columns` and `bin/axum-fixture-checks`
- `bin/axum-api-namespace [--check] [--dry-run] [--all|<slug>…]` — serve every domain route under `/api/<slug>/` per [`spec/form-namespacing/`](../spec/form-namespacing/): rewrites each not-yet-namespaced `api/` path token in the crate's `src/`, `tests/` and docs, `openapi/hand/routes.yaml`, `examples/api-create.http`, both front-ends' fetch paths, and the form's own docs; leaves `openapi/`, `lib/api/` module paths and other hosts' URLs alone. The served OpenAPI document moves to `/api/<slug>/openapi.yaml`; `/_health/*` stays outside. Run it on a newly scaffolded crate, then regenerate the OpenAPI files. Idempotent
- `bin/axum-request-validation [--check] [--root <dir>] [--all|<slug>…]` — derive `Validate` on each controller's `Params` from the column types (`text` length cap, `NUMERIC(p,s)` range from `sql/`, `date` plausible-year window) and call it in `add` and `update`; a failure is a `422` naming the fields in camelCase with the rule codes, never the values. Writes the identical `support/validation.rs` into every crate. Idempotent
- `bin/axum-fixture-checks [--check] [--all|<slug>…]` — put an allowed value wherever a fixture or a test's literal `INSERT` breaks a CHECK constraint; needs Postgres
- `bin/axum-entity-routes [--check] [--root <dir>] [--all|<slug>…]` — give every `sql/` table a migration, model, controller, and test, unless a hand-written controller already reaches it. Run after adding a table, then run `bin/axum-soft-delete`
- `bin/axum-sql-columns [--check] [--root <dir>] [--all|<slug>…]` — add each `sql/` column a crate's table lacks, under its `sql/` name: one new migration, dated by `--stamp` or today, with the column and its CHECKs, `NOT VALID`, a model field, and an optional `Params` field in the insert and update. Refuses a `NOT NULL` column without a default. Run after adding a column to `sql/`
- `bin/axum-patch-merge [--check] [--root <dir>] [--all|<slug>…]` — roll out RFC 7396 JSON Merge Patch (`support/patch.rs` + `merge_patch` in `update`) across every crate so omitted fields stay unchanged, explicit `null` clears nullable fields, and `422` rejects invalid values
- `bin/axum-crud-tests [--check] [--root <dir>] [--all|<slug>…]` — generate seeded CRUD request tests (`tests/requests/generated_crud.rs`, 2,308 tests across 376 crates) checking `POST`/`GET`/`PATCH`/`DELETE` against live PostgreSQL
- `bin/test-pq-tls [--offline]` — verify TLS 1.3 `X25519MLKEM768` (`0x11ec`) hybrid post-quantum key exchange against TLS PostgreSQL 19 over `sslmode=verify-full` and fail on classical fallback
- `bin/axum-soft-delete [--check] [--root <dir>] [--all|<slug>…]` — make `DELETE` mark and cascade, make reads and updates skip marked rows, narrow uniqueness to live rows, and take `deleted_at` out of every body
- `bin/test-axum-routes` — assert every crate exposes its domain HTTP API
- `bin/generate-api-transcripts [--check] [<slug>…]` — record a real `examples/api-create.http` transcript
- `bin/back-end-with-axum/migrate-from-loco/` — the shared `support/` source, and a record of the one-shot conversion from Loco and SeaORM. The conversion predates ADR-7, so it still emits auth

## Verify

```sh
for d in forms/*/back-end-with-axum; do
  (cd "$d" && cargo test) || echo "FAIL: $d"
done
```
