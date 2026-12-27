# Person names

Status: **implemented**, gated by `bin/given-family-names`.

## Rules

1. **A form that asks for a name in two parts calls them given name and family name**,
   never first name and last name. Which part comes first depends on the culture.
2. **Every layer uses the same two names**: `given_name` and `family_name` in `sql/`,
   the crates and the generated files; `givenName` and `familyName` in the front ends,
   the examples and the API's JSON. A prefix says whose name it is, as in
   `child_given_name`.
3. **Two parts asked for are two parts stored.** With one column, the API can't tell
   that a part is missing.
4. **`given_name` holds every given name**, and may be blank: some people have one
   name. That name goes in `family_name`.
5. **Labels say "Given name" and "Family name".** A form that copies a printed form
   keeps its wording, such as "Surname" or "First names", over the same fields.

## Not covered

- A form that asks for one full name keeps one field. The waiting-list cards do this.
- A clinician's name is one field, except in `prescription-request`, which asks for
  two parts.
- `executor_first_name` and `executor_second_name` in
  `united-kingdom-last-will-and-testament` are the names of the first and second executor.
- `united-kingdom-nhs-england-medical-exemption-certificate` also stores `name`, the
  name as printed on the certificate.

## Records that already exist

Each crate has a migration, `<stamp>_given_family_names`. It moves a stored single name
to `family_name` whole and leaves `given_name` blank, because no rule can divide a name
safely. When reading browser drafts or importing JSON written before 2026-12-23,
map former keys into the corresponding current fields in that form. Preserve
explicit current values, including blanks, and keep unrelated properties intact.
An old single name that became two fields belongs in the family field, whole.
Perform the conversion before defaults are applied. Keep writing current names.

## Verification

`bin/given-family-names --check --all` lists every old field name and label, and every
single column behind a two-part question. It runs in CI. Without `--check` it converts
a form.
