# Agile Consulting Scorecard — Running the system

Run every command from `forms/agile-consulting-scorecard-for-hiring-help/`.

## HTML front end

No build step. Serve the folder, because the scripts are ES modules and a browser
does not load those from `file://`:

```sh
python3 -m http.server 8000 --directory front-end-with-html
```

- `index.html` — the six-step questionnaire with a live score and downloads
- `report.html` — the printable report
- `dashboard.html` — the reviewer's table

## Svelte front end

```sh
cd front-end-with-svelte
pnpm install
pnpm run dev      # http://localhost:5173
pnpm run check    # types
pnpm run test     # unit tests, including the golden sample
```

The questionnaire is at `/agile-consulting-scorecard-for-hiring-help/` and the
dashboard below it at `agile-consulting-scorecards-for-hiring-help/`.

## Back end

A Rust JSON API over PostgreSQL. It stores and serves scorecards. It does not grade
them. Set `DB_URL` first, as [the consume-the-API tutorial](../../../docs/tutorials/05-consume-the-api.md)
shows.

```sh
cd back-end-with-axum
cargo run -- db migrate
cargo run -- start
cargo test
```

The contract is [`openapi/combined/openapi.yaml`](../openapi/combined/openapi.yaml),
which the server also serves at
`/api/agile-consulting-scorecard-for-hiring-help/openapi.yaml`.

## Checks

From the repository root:

```sh
bin/test-form agile-consulting-scorecard-for-hiring-help
bin/test-personas agile-consulting-scorecard-for-hiring-help
bin/test-engine-parity agile-consulting-scorecard-for-hiring-help
```

## The golden sample

`samples/sample-grade.json` is the grade of `samples/sample-assessment.json`.
`front-end-with-svelte/src/lib/engine/parity.test.ts` compares it with the engine.
When a rule changes on purpose, update the file by hand from the test's output, after
checking the new grade against [`scoring-protocol.md`](./scoring-protocol.md).
