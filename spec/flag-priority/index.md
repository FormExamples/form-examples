# Flag priority

Status: **implemented**, gated by `bin/test-flag-priority`. Added from the
[2026-12-22 audit](../../docs/audits/2026-12-22.md), finding A2.

A safety flag has a priority. The database, the API and every engine must accept
the same values.

## Rules

1. **The values are `high`, `medium` and `low`**, unless a form's own SQL `CHECK`
   lists others. The `CHECK` on the form's flag table is the source of truth.
2. **An engine only emits values in that list.** This applies to the JavaScript,
   TypeScript and Rust engines, their type definitions and their sample data.
3. **`urgent` is not a priority in forms whose `CHECK` omits it.** Those engines use
   the top level their `CHECK` lists: `critical` where it has one, otherwise `high`,
   as decided for `diabetes-assessment` on 2026-09-07.
4. **Urgency goes in the text.** A flag that needs action within a set time says so
   in `suggestedAction`.
5. **Adding a level is a fleet decision.** Change this spec first, then `sql/`, the
   derived artefacts, the crates and the engines together.

This covers flag priority only. Fields that record how urgent a referral is, such
as `routine` or `urgent`, follow their own instrument (`spec.md` §3.4).

## History

On 2026-12-23, 41 forms used `urgent` although their `CHECK` omits it. 26 have
`critical` in the `CHECK` and now use that. The other 15 use `high`.

## Verification

`bin/test-flag-priority [<slug>…]` compares the priorities in each engine's source,
and in each persona's `expected`, with the form's SQL `CHECK` list. It runs in CI.
