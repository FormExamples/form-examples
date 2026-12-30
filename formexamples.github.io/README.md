# formexamples.com

Static documentation site for the [form-examples](https://github.com/formexamples/form-examples) monorepo. Built with SvelteKit + adapter-static, deployed to GitHub Pages.

## Develop

```sh
pnpm install
pnpm run dev
```

## Build

```sh
pnpm run build
pnpm run preview
```

## Deploy

Run `make github-pages` (`bin/make-github-pages`) from the monorepo root after pushing `main`. That exports this directory via `git subtree push` to `FormExamples/formexamples.github.io` and triggers `.github/workflows/deploy.yml` pinned to the exact immutable monorepo commit SHA (`source_rev`).
