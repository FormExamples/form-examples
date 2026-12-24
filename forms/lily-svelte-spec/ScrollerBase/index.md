# ScrollerBase

See `components/scroller-base/index.md` for canonical documentation.

## Usage

Each direct child element is one step. `onIndexChange` reports its current zero-based index when it crosses the trigger line. Inserted, removed and reordered steps use the new order. `onProgressChange` reports a fraction from 0 to 1 on mount, scroll and resize. Progress works independently of step observation.

```svelte
<script lang="ts">
  import ScrollerBase from "./ScrollerBase.svelte";
  let intro = $state(true);
  let active = $state(0);
  let progress = $state(0);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={intro}
  /> Include introduction</label
>
<ScrollerBase
  label="Walking route"
  onIndexChange={(index) => (active = index)}
  onProgressChange={(value) => (progress = value)}
>
  {#if intro}<section>Start at the station</section>{/if}
  <section>Cross the footbridge</section>
  <section>Follow the canal</section>
</ScrollerBase>
<p>Step {active + 1}</p>
<progress
  max="1"
  value={progress}
  aria-label="Route progress"
></progress>
```

---

Lily™ and Lily Design System™ are trademarks.
