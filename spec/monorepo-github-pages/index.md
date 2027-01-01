# Monorepo GitHub pages

Goal: publish Monorope GitHub pages by using the monorepo git subtree to export a sibling read-only repo.

This project is a monorepo: `~/git/<organization>/<repo>`

This project contains a GitHub pages subproject: `~/git/<organization>/<repo>/<repo>.github.io`

The GitHub pages subproject uses:

- [GitHub Pages](https://pages.github.com/)
- [SvelteKit](https://svelte.dev/docs/kit/)
- [Lily Design System](https://github.com/LilyDesignSystem/lily-design-system)

## Publish

To publish the GitHub pages subproject, use git subtree to derive a sibling top-level read-only export project: `~/git/<organization>/<repo>.github.io`

## Maintenance

Always maintain the GitHub pages subproject: `~/git/<organization>/<repo>/<repo>.github.io`

To maintain the sibling top-level read-only export project, always use git subtree; never work directly in: `~/git/<organization>/<repo>.github.io`

## Worked examples

The examples page counts the generated scenarios and forms, explains how to
check a scenario against the engine, and links to the outstanding clinical
review questions. Example counts and search entries come from the same
persona files as the regression tests.

## Forms on the site

There is **one authoritative publisher**: the exported sibling repository's
workflow (`formexamples.github.io/.github/workflows/deploy.yml`), triggered by
`bin/make-github-pages`. The monorepo root does not run a second GitHub Pages
deploy workflow.

Every deployment must be pinned to an **immutable 40-character monorepo commit
SHA** (passed as `source_rev` on `workflow_dispatch`, or recorded in
`formexamples.github.io/SOURCE_REVISION`). The workflow must never check out a
floating branch name such as `main`. It must also refuse to publish a commit for
which the monorepo's `ci.yml` has no successful run.

Before upload, `formexamples.github.io/scripts/build-forms.mjs` must:

- verify that the assembled form apps in `build/` match the full set of
  advertised slugs in `src/lib/data/forms.generated.ts` (rejecting missing
  sources, invalid concurrency, empty selections, missing app pages, shells or
  assets, and any mismatch between advertised slugs and assembled apps);
- record the pinned source revision and assembled form inventory in
  `build/build-info.json`;
- keep only a bounded tail of child-process diagnostics per worker.

Every form's own Svelte front-end is served on the site under its slug, with
all its routes, for example
`https://formexamples.github.io/pre-operative-assessment-by-clinician/` for
`forms/pre-operative-assessment-by-clinician/front-end-with-svelte/`.

- **Built from the form, not copied into the site.** The form's source stays
  the only source. Its `vite.config.ts` switches to `@sveltejs/adapter-static`
  when `VITE_FORM_EXAMPLES_SITE=1`: its assets go under `/_app/<slug>/`, so no
  two forms' assets collide. Its `src/routes/<slug>/+layout.ts` prerenders every
  page the crawler reaches, with the site's trailing slash, and the app writes
  a `/<slug>/200.html` shell for the rest. Without the variable the form builds
  and runs exactly as before.
- **Assembled by the site's deploy.** `formexamples.github.io/scripts/build-forms.mjs`
  runs after the site's own build. It builds each form that opts in and copies
  its `/<slug>/` pages and `/_app/<slug>/` assets into the site's `build/`. The
  deploy workflow sparse-checks-out the monorepo's
  `forms/*/front-end-with-svelte/`, without the vendored theme CSS, because
  every form loads the site's one copy at `/themes/`. Publishing stays a
  `git subtree` push of `formexamples.github.io/`. When that push has nothing
  new, `bin/make-github-pages` starts the deploy workflow itself, so a change
  to a form alone still reaches the site.
- **Pages that are not prerendered.** A record page, `/<slug>/.../[id]/`, has no
  file. GitHub Pages serves the site's `404.html`, which forwards any path under
  a form to that form's `200.html?__spa=<path>`. A script in the form's
  `app.html` puts the path back before the router starts, so the app renders
  that page. Any other missing path shows "Page not found".
- **No back end.** The site is static, so each form runs in the browser alone.
  To protect visitors on shared machines, Svelte assessment drafts default to
  **in-memory storage only** when built with `VITE_FORM_EXAMPLES_SITE=1` (no
  assessment data is persisted to `localStorage`; only display preferences such
  as theme, locale, and text size use browser storage under the form's own keys
  per [`spec/form-namespacing/`](../form-namespacing/)). See
  [`docs/privacy-and-access.md`](../../docs/privacy-and-access.md) for how to
  delete any older drafts. The dashboards show the form's sample data, and the
  PDF report is built in the browser with pdfmake rather than by a server
  endpoint.

### PDF asset loading

Concurrent downloads share one pending request per script URL. A failed
script must be removed and its pending request forgotten so the next
download can retry without reloading the report.
