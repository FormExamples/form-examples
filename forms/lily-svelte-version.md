# Lily Svelte Headless — pinned version

This monorepo's `front-end-*-with-svelte/` subprojects conform to the
**Lily Design System Svelte headless** component contract.

**As of 2026-09-16, `@lilydesignsystem/svelte-headless` is a real pnpm
dependency in every form**, not a specification consumed only at authoring
time. (Published under the unscoped name `lily-design-system-svelte-headless`
for one day, then moved to the `@lilydesignsystem` npm scope the same day —
see the History note below; `bin/svelte-lily-scope-rename` did the rename
fleet-wide.) `bin/svelte-lily-pnpm-migrate` compared each form's
hand-authored `src/lib/components/ui/<Name>.svelte` against the published
package (comment/quote-style-insensitive) and, for every one that was a
faithful mirror, deleted the local file and rewrote its importers to
`import { Name } from "@lilydesignsystem/svelte-headless"`.

On 2026-12-23 `bin/svelte-lily-components` replaced the rest: Alert, Fieldset, Form,
Select, StepList and StepListItem. What a copy added is now written where the component
is used (`novalidate` on `Form`, `aria-current` on `StepListItem`) or styled by its
element (`.fieldset > legend`). Still local:

- `NumberInput.svelte` — its value may be `null`, this repo's unanswered number; Lily's
  type allows only `undefined`.
- A component with props of its own, such as a `Fieldset` with a description (28 forms)
  or a `Select` given `options` (19 forms).

See
[`AGENTS-front-end-svelte.md`](AGENTS-front-end-svelte.md) §2 for the
updated consumption model, and
[`lily-svelte-helpers-version.md`](lily-svelte-helpers-version.md) for the
picker family's own (larger) pnpm migration.

## Pinned upstream commit

| Field            | Value                                                                  |
|------------------|------------------------------------------------------------------------|
| Repository       | `lilydesignsystem/lily-design-system` (subdir `lily-design-system-svelte-headless` — the git subdirectory name is unchanged by the npm scope move) |
| Pinned commit    | `228e155d6a`                                                            |
| npm package depended on | `@lilydesignsystem/svelte-headless` `^0.1.0` |
| Date pinned      | 2026-12-23                                                              |
| Snapshot         | [`lily-svelte-spec/`](lily-svelte-spec/) — one subdirectory per component |

This pin is the contract our forms build against, and remains the
reference the sync/rename tools read from. The npm dependency version
forms actually consume is pinned separately, by ordinary semver range in
each form's `package.json`. Newer Lily Svelte commits may introduce
breaking API changes; verify with `bin/lily-svelte-sync --check` and the
per-form Svelte tests before bumping either pin.

## How to refresh

1. Update your local Lily checkout:
   `git -C ~/git/lilydesignsystem/lily-design-system fetch && git -C ~/git/lilydesignsystem/lily-design-system checkout <new-hash>`
2. Run `bin/lily-svelte-sync` to copy the new component sources into
   `forms/lily-svelte-spec/` and update the *Pinned commit* / *Date pinned*
   rows of this file.
3. Spot-check a few `front-end-form-with-svelte/` subprojects with
   `pnpm install && pnpm check && pnpm test`.
4. Commit with a message referencing the new upstream hash.
