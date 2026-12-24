# ScrollerVideo

See `components/scroller-video/index.md` for canonical documentation.

## Usage

Write an `alt` description and put the story in the foreground steps so people can follow it without the video. Scroll position maps to a fraction of the duration. If the metadata arrives late, the video seeks to the latest position without waiting for another scroll.

```svelte
<script lang="ts">
  import ScrollerVideo from "./ScrollerVideo.svelte";
  let progress = $state(0);
</script>

<ScrollerVideo
  label="Animation timeline"
  src="/media/animation-preview.webm"
  alt="A rabbit wakes up and steps out into a meadow."
  onProgressChange={(value) => (progress = value)}
>
  <section>The rabbit wakes up.</section>
  <section>The rabbit explores the meadow.</section>
</ScrollerVideo>
<progress
  max="1"
  value={progress}
  aria-label="Scene progress"
></progress>
```

---

Lily™ and Lily Design System™ are trademarks.
