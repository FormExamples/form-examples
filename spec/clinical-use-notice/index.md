# Clinical-use notice

Status: **implemented** by `bin/clinical-use-notice`. Added from the
[2026-12-22 audit](../../docs/audits/2026-12-22.md), findings A16 to A18.

The forms are public, look like working clinical tools, and have not been
clinically validated. Every page and every PDF says so.

## Rules

1. **Every page has the notice**: each HTML form page and dashboard, every page of
   each Svelte front end, and the public site.
2. **Every PDF page has a short form of it.** A printed page keeps it too, so it does
   not carry the `no-print` class.
3. **The wording is the same everywhere**:

   > **Example only. Not for clinical or official use.** Results have not been
   > validated. Do not use them to make decisions, and do not enter real patient or
   > personal data.

   In a PDF: "Example only. Not for clinical or official use. Results have not been
   validated."
4. **It cannot be dismissed.**
5. **It does not replace correct scoring.** A known error is fixed or the result is
   withheld (see [`scoring-engine-parity`](../scoring-engine-parity/index.md)).
6. **Removing it from a form is a maintainer decision**, taken when that form has been
   clinically validated and meets its device classification.

## Verification

`bin/clinical-use-notice --check --all` fails if a page, stylesheet, layout or PDF
client lacks the notice.
