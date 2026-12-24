# VideoPlayer

See `components/video-player/index.md` for canonical documentation.

## Usage

Keep the native controls available. Enabling `autoplay` requests playback when at least half the video is visible and pauses below that point. This uses an intersection observer, so browsers without one leave playback to the user. A changed source gets a fresh visibility check.

```svelte
<script lang="ts">
  import VideoPlayer from "./VideoPlayer.svelte";
  let autoplay = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={autoplay}
  /> Play when half visible</label
>
<VideoPlayer
  src="/media/animation-preview.webm"
  label="Animation preview"
  {autoplay}
  muted
>
  {#snippet caption()}Big Buck Bunny preview{/snippet}
</VideoPlayer>
```

---

Lily™ and Lily Design System™ are trademarks.
