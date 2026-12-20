# OneTimePasswordInput

A single text field for a verification code. It preserves leading zeros and requests one-time-code autofill.

## Canonical documentation

See [components/one-time-password-input/index.md](../../../components/one-time-password-input/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import OneTimePasswordInput from "./OneTimePasswordInput.svelte";
  let code = $state("");
</script>

<OneTimePasswordInput
  label="Verification code"
  length={6}
  bind:value={code}
/>
```

Set `inputMode="text"` and `pattern="[A-Z0-9]*"` for codes that can include uppercase letters. The `length` prop limits typing. Your application decides when to submit and verify the code.

## Files

- `OneTimePasswordInput.svelte` — Svelte 5 implementation using runes
- `OneTimePasswordInput.test.ts` — vitest + @testing-library/svelte tests
- `OneTimePasswordInput.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
