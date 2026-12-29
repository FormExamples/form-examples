# TypeScript 7 in the Svelte front-ends

Status: **implemented**, gated by `bin/svelte-typescript-7`.

## Rules

1. **Every `front-end-with-svelte/` is type-checked with TypeScript 7.1**, by
   `svelte-check --tsgo`, on SvelteKit 3.
2. **TypeScript 7.1 is installed as `@typescript/native`**
   (`npm:typescript@~7.1.2`), with `@sveltejs/ts-content-mapper`, which
   `tsconfig.json` names in `contentMappers`. Without that entry TypeScript 7
   does not read `.svelte` files.
3. **`typescript` stays on 6, for linting only.** `typescript-eslint` uses the
   TypeScript 6 JavaScript API and does not accept 7. Drop TypeScript 6, the
   alias and `--tsgo` once it does
   (<https://github.com/typescript-eslint/typescript-eslint/issues/10940>).

4. **Every export of a route or hooks module has a type** (`+page.ts`,
   `+layout.ts`, `+server.ts` and the rest). Content mappers transform only
   `.svelte` files, so SvelteKit's implicit typing of these modules is gone:
   without a type, a wrong value passes. Use `export const` with a type from
   `./$types`, or `satisfies`, never `export function`.

## Limits

- `svelte-check` calls its TypeScript 7 support experimental.
- `formexamples.github.io` is not a form and stays on TypeScript 6.

## Verification

`bin/svelte-typescript-7 --check --all` checks the configuration and lockfile of
every front-end; CI also runs `pnpm run check` in each.
