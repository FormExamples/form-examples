# Image

`Image` renders a single `<img>` with required alternative text. It forwards native image attributes, including `loading`, `width` and `height`.

## When to use it

- Any visible image in page content, with required alt text.
- Images with an attribution or description that belongs inside a `<figure>`.
- Lazy-loaded images below the fold.

## When not to use it

- For a graphical form submit button. Use `ImageInput`.
- For user-uploaded image files. Use `ImageFileInput` or `FileUpload`.
- For decorative background graphics. Use CSS background images instead.
- For responsive media with multiple sources. Use `Picture` with one or more `<source>` elements.
- For QR codes. Use `QrCodeImage`.

## How to use it

Pass `src` and `alt`. Use `loading="lazy"` to defer loading below the fold. To add a caption, place the image and a `<figcaption>` together inside a native `<figure>`.

## Props

- `class` (string, optional) - CSS class appended after the base `image` class.
- `src` (string, required) - Image source URL.
- `alt` (string, required) - Alternative text for screen readers.
- `loading` (`"lazy" | "eager"`, optional) - Native browser loading mode.
- `...restProps` - Additional attributes for the `<img>`.

## Usage

```svelte
<script lang="ts">
  import Image from "./Image.svelte";
</script>

<Image
  src="/photo.jpg"
  alt="A sunset over the ocean"
/>
```

```svelte
<script lang="ts">
  import Image from "./Image.svelte";
</script>

<figure>
  <Image
    src="/photo.jpg"
    alt="A sunset over the ocean"
  />
  <figcaption>Photo by Jane Doe</figcaption>
</figure>
```

```svelte
<script lang="ts">
  import Image from "./Image.svelte";
</script>

<Image
  src="/large-photo.jpg"
  alt="Landscape"
  loading="lazy"
/>
```

```svelte
<script lang="ts">
  import Image from "./Image.svelte";
  const photos = [
    { src: "/a.jpg", alt: "Photo A", caption: "First photo" },
    { src: "/b.jpg", alt: "Photo B", caption: "Second photo" },
  ];
</script>

{#each photos as p}
  <figure>
    <Image
      src={p.src}
      alt={p.alt}
      loading="lazy"
    />
    <figcaption>{p.caption}</figcaption>
  </figure>
{/each}
```

```svelte
<script lang="ts">
  import Image from "./Image.svelte";
</script>

<Image
  src="/banner.jpg"
  alt="Site banner"
  class="hero-image"
  data-testid="hero"
  width="1200"
  height="400"
/>
```

## Accessibility

- Supply descriptive `alt` text for meaningful images. Use `alt=""` for a purely decorative image.
- `<figure>` + `<figcaption>` semantically associate the caption with the image.
- Lazy loading does not affect accessibility - the alt text is still available.

## Related components

- `ImageInput` - graphical `<input type="image">` submit button.
- `ImageFileInput` - file input restricted to image files.
- `QrCodeImage` - accessible wrapper for QR code content.
- `Figure` - group a visual and its caption under a single accessible name.
- `FeaturePhoto` - responsive photo component with alt-text validation.

---

Lily™ and Lily Design System™ are trademarks.
