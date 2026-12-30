# Incomplete assessments

Status: **implemented** from the [2026-12-22 audit](../../docs/audits/2026-12-22.md),
finding A18. An unanswered question is not a normal answer. Before this spec, about 60
scored forms returned their lowest or "normal" result when blank.

## Rules

1. **Scored items.** Each instrument names the items its published method needs. An
   item is unanswered when it is `''` or `null`.
2. **No reassuring result from an incomplete assessment.** While any scored item is
   unanswered, the engine works out the least severe result still possible.
   - If that is the lowest (reassuring) band, the band is withheld: `''`, shown as
     "Incomplete". A total that would be read as final is `null`.
   - If the answers already reach a higher band, that band is shown, marked
     provisional ("at least"). An incomplete form never hides a raised result.
3. **Say what is missing.** An incomplete assessment raises a flag that names, or
   counts, the unanswered items.
4. **Safety flags do not wait.** A flag that one answer justifies fires as soon as
   that answer is given.
5. **Published exceptions win.** Where the method defines a missing value (for example
   SOFA's baseline of 0 when it is unknown), follow it and say so in the report.
6. **Both front ends follow the same rule**, in the engine, not only by blocking submit.
7. **The database can store it.** A grade column for a score that can be withheld allows
   `NULL` and has no default; one for a band allows `''` and defaults to it. A CHECK uses
   the engine's own words. Every SQL grade table also carries
   `provisional BOOLEAN NOT NULL DEFAULT FALSE` and
   `missing_items JSONB NOT NULL DEFAULT '[]'::jsonb` so a reader of the database sees
   whether a saved grade is provisional and which items were unanswered without parsing
   flag text. `bin/test-engine-sql-values` and `bin/sql-grade-provisional-columns --check`
   check this.
8. **Blank checks must grade the selected forms.** Reject unknown options,
   unknown or repeated names and empty runs. Only the documented forms without
   scoring engines may be skipped during a full run. A missing or broken
   engine on a scored form fails the check.
9. **Check one missing answer at a time.** For the reviewed cases in
   [single-cleared-answers.json](../../etc/single-cleared-answers.json),
   start with the named persona and any specified changes. Require the
   expected reassuring output before clearing anything. Clear each listed
   field on a fresh copy and check the specific output fields against
   the form's incomplete values. A missing persona, path, output or case
   is a failure. Use `$` for a flat persona in `set` and `required`. Both
   accept dot-separated section paths such as `obstetricHistory.previousComplications`.
   Output keys can likewise address a nested value such as
   `controlStatus.controlClass`. Only properties of the record itself count.
   Keep optional and conditional fields explicit in the
   domain specs and test them separately. No exceptions are allowed for
   the required answers in these cases.

`glasgow-coma-scale` is the reference implementation.
