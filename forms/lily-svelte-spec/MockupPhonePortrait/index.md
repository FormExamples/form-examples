# MockupPhonePortrait

A box area that looks like a mobile phone.

## Canonical documentation

See [components/mockup-phone-portrait/index.md](../../../components/mockup-phone-portrait/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupPhonePortrait from "./MockupPhonePortrait.svelte";
</script>

<MockupPhonePortrait label="Booking confirmed for Friday"
  ><span>Booking confirmed for Friday</span></MockupPhonePortrait
>
```

## Files

- `MockupPhonePortrait.svelte` — Svelte 5 implementation using runes
- `MockupPhonePortrait.test.ts` — vitest + @testing-library/svelte tests
- `MockupPhonePortrait.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
