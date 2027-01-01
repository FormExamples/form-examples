# Privacy, Browser Storage, and Connected Access Control

This guide documents both the public static demo's browser-storage posture and
the security controls demonstrated on the connected QRISK3 back-end pilot
(Phase 15 **P1-05**).

## 1. Public demo (`formexamples.github.io`): in-memory drafts and synthetic data

Every form served on the public static site is built with
`VITE_FORM_EXAMPLES_SITE=1`:

- **Synthetic data only.** Every page displays the notice banner warning
  visitors not to enter real patient or personal data.
- **In-memory assessment drafts by default.** Every Svelte front-end store
  routes draft reads and writes through `readDraft`, `writeDraft`, and
  `clearDraft` (`bin/svelte-demo-in-memory` + `bin/svelte-autosave-restore-fix`).
  When `VITE_FORM_EXAMPLES_SITE=1`, drafts live in an in-memory `Map` for the
  current tab only and are never written to `localStorage` or `sessionStorage`.
  Closing or reloading the tab discards them.
- **Standalone / local development.** When run locally without
  `VITE_FORM_EXAMPLES_SITE=1`, `localStorage` autosave remains active so
  developers and automated reload tests can verify draft recovery.

### Deleting existing browser drafts

If a visitor previously used an older build or a local HTML front-end that
stored a draft in `localStorage`:

1. **In the form UI:** click **Start over** (or **Discard and start over** in
   the restore banner). `clearDraft()` removes both the in-memory draft and any
   matching `localStorage` key for that form.
2. **In browser site settings:** open your browser's Site Data / Storage panel
   for `formexamples.github.io` (or `localhost`) and choose **Clear site data**
   to delete all stored keys (drafts and theme/locale preferences) at once.
3. **In browser DevTools Console:** remove only assessment draft keys while
   keeping display preferences:

```js
for (const key of Object.keys(localStorage)) {
  if (key.includes('.front-end-with-svelte.') || key.includes('.front-end-with-html.')) {
    localStorage.removeItem(key);
  }
}
```

## 2. Connected back-end pilot: authentication, authorization, and audit trail

As noted in [`SECURITY.md`](../SECURITY.md), the scaffolded Axum crates in this
repository are example code and do not ship with authentication by default. The
QRISK3 pilot crate (`forms/qrisk3-cardiovascular-disease-risk-score/back-end-with-axum/`)
demonstrates the required controls for any connected deployment:

### Authentication (`support/auth.rs`)

- Configure bearer tokens via `API_AUTH_TOKENS` using comma-separated entries:
  - `token:subject:clinician` — clinician principal
  - `token:subject:admin` — administrator principal
  - `token:subject:patient:<patient-uuid>` — patient principal scoped to one
    `patients.id` UUID
- Tokens are verified in constant time.
- In production-like environments (`APP_ENV=production`), startup fails if
  `API_AUTH_TOKENS` is unset or empty, and every domain route rejects missing
  or invalid `Authorization: Bearer <token>` headers with RFC 9457
  `401 Unauthorized`.
- In development or test environments, authentication is enforced whenever
  `API_AUTH_TOKENS` is set or `API_AUTH_REQUIRED` is `1`, `true`, `yes` or `on`.
  A value that is not understood stops start-up.
- The HTML dashboard takes a token typed into its error banner. It is kept in
  the page only, not in browser storage.
- Health probes (`/_health` and everything under it, `/_ping`, `/health`,
  `/ready`) and the OpenAPI
  document (`/api/qrisk3-cardiovascular-disease-risk-score/openapi.yaml`) stay
  accessible without clinical credentials.

### Record-level authorization

- `clinician` and `admin` principals may read and mutate records across
  patients.
- A `patient:<uuid>` principal is read-only (`GET` only) and strictly scoped to
  their own `patient_id`:
  - `GET /patients/{id}` returns `403 Forbidden` if `{id}` does not match the
    caller's `patient_id`.
  - `GET /qrisk3_cardiovascular_disease_risk_scores/{id}` returns
    `403 Forbidden` if the row's `patient_id` does not match.
  - `GET /dashboard/assessments` filters SQL results to
    `s.patient_id = caller.patient_id`.
  - Any `POST`, `PUT`, `PATCH`, `DELETE`, or clinician-directory request from a
    `patient` principal returns `403 Forbidden`.

### Append-only audit trail and PHI-free logging (`support/audit.rs`)

- Each audited request writes two rows: the attempt (`status_code` 0) before
  any work, and the outcome after it. If the attempt cannot be written, the
  request is refused with `503` and nothing is read or changed. If only the
  outcome cannot be written, the attempt row remains.
- A caller's `x-request-id` longer than 128 bytes is replaced, so it cannot
  stop the row being written.
- A database trigger (migration `20261231120000_audit_logs_append_only`)
  rejects `UPDATE`, `DELETE` and `TRUNCATE`. A role that owns the table can
  still disable the trigger, so a deployment must run the service as a role
  that does not own it.
- Migration `20261230000000_audit_logs` creates an append-only `audit_logs`
  table storing only operational metadata: `id`, `occurred_at`, `request_id`,
  `actor_subject`, `actor_role`, `http_method`, `route_path`, `resource_type`,
  `resource_id`, and `status_code`.
- Request bodies, response bodies, query parameters, patient names, NHS
  numbers, and clinical values are **never** written to `audit_logs` or emitted
  by structured `tracing` events.
