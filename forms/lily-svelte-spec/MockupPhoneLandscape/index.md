# MockupPhoneLandscape

A box area that looks like a mobile phone in landscape orientation.

## Usage

The frame and its contents form one image. Describe the preview in `label` and keep interactive controls outside the frame.

```svelte
<script lang="ts">
  import MockupPhoneLandscape from "./MockupPhoneLandscape.svelte";
</script>

<MockupPhoneLandscape label="Map showing the route to the library"
  ><span>Map showing the route to the library</span></MockupPhoneLandscape
>
```

## Props

- `class`: `string` — extra CSS classes.
- `label`: `string` — accessible label.
- `children`: `Snippet` — optional preview content.

---

Lily™ and Lily Design System™ are trademarks.
