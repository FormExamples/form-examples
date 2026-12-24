# Visible

See `components/visible/index.md` for canonical documentation.

## Usage

The child snippet receives `true` when at least `threshold` of the element intersects the viewport. With `once` enabled the first qualifying view stays visible. Turn `once` off to resume observation. The initial value is `false` during server rendering and in environments without `IntersectionObserver`.

```svelte
<script lang="ts">
  import Visible from "./Visible.svelte";
  let once = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={once}
  /> Remember the first view</label
>
<Visible
  {once}
  threshold={0.5}
  data-testid="preview"
>
  {#snippet children(visible)}<p>
      {visible ? "Preview in view" : "Waiting for the preview"}
    </p>{/snippet}
</Visible>
```

---

Lily™ and Lily Design System™ are trademarks.
