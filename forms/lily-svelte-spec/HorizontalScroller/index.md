# HorizontalScroller

The region is a keyboard stop. With the region focused, Left and Right move by `step` pixels (100 by default). Home and End move to the start and end in the current writing direction. Inputs and other controls inside the region retain their own keys. A supplied `onkeydown` can cancel scrolling with `preventDefault()`.

```svelte
<script lang="ts">
  import HorizontalScroller from "./HorizontalScroller.svelte";
</script>

<HorizontalScroller
  label="Weekly notes"
  step={160}
>
  <label>Monday <input type="text" /></label>
  <label>Tuesday <input type="text" /></label>
</HorizontalScroller>
```

Set horizontal overflow and lay out the children in your stylesheet. Keyboard scrolling is immediate when the operating system requests reduced motion or the document has `data-motion="reduce"`.

See the [HorizontalScroller guide](../../../components/horizontal-scroller/index.md) for layout examples.

---

Lily™ and Lily Design System™ are trademarks.
