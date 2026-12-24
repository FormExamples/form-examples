# ImageCropper

A headless container for cropping and resizing an image to a selected region. Declares a `role="application"` region with an accessible label and relies on the consumer to provide the actual image and crop overlay surface (image + overlay, canvas, SVG handles, or a third-party cropping library).

## What it is

A Svelte 5 headless component that renders `<div class="image-cropper ...">` with `role="application"` and `aria-label`. The `children` snippet is where the consumer plugs in an `<img>`, `<canvas>`, `<svg>`, or any cropping implementation.

## What it does

- Gives the editing surface the `application` role and a keyboard focus target.
- Applies the accessible name via `aria-label`.
- Forwards `...restProps` onto the `<div>`.
- Uses percentages to move or resize the selection within the image. Mirrors the rectangle in the four `data-crop-*` attributes and `--crop-*` CSS properties.
- Leaves drawing, pointer input and image processing to the consumer.

## When to use it

- Avatar and profile-photo editors that frame an image to a fixed region.
- Media upload workflows that need a drag-to-frame crop before saving.
- Document scanning and content management where a region of an image must be isolated.

## When not to use it

- Simply selecting and previewing a file - use `ImageFileInput`.
- Capturing a handwritten signature - use `SignaturePad`.
- Displaying an image without editing - use `Image`.
- Any place where `role="application"` is not actually needed - it suppresses screen-reader browse mode and should only be used for genuine custom input widgets.

## How to use it

1. Import the component.
2. Provide a translated `label` (for example, `"Crop your profile photo"`).
3. Place an image and crop overlay inside `children`.
4. Implement all pointer/touch/stylus handling on that surface.

## Props

- `class` (string, optional, default `""`) - merged with the base `image-cropper` class.
- `label` (string, required) - accessible description via `aria-label`.
- `crop` (optional) — a rectangle with `x`, `y`, `width` and `height` in percent. Defaults to the full image.
- `onCropChange` (optional) — receives the new rectangle after a keyboard change.
- `children` (Snippet, required) - the image and crop overlay surface.
- `...restProps` - spread onto the `<div>`.

## Usage

Use the same rectangle for the selection overlay and the `crop` prop. Update it from `onCropChange` for keyboard input and from your pointer handlers for dragging. Supplying a new rectangle updates the starting point for the next keypress without firing a change callback.

```svelte
<script lang="ts">
  import ImageCropper from "./ImageCropper.svelte";
  const start = { x: 10, y: 15, width: 70, height: 60 };
  let crop = $state({ ...start });
  const instructions = $props.id();
</script>

<p id={instructions}>Use the arrow keys to move. Hold Alt to resize or Shift for larger steps.</p>
<ImageCropper
  label="Crop diagram"
  {crop}
  onCropChange={(next) => (crop = next)}
  aria-describedby={instructions}
>
  <svg
    width="240"
    height="240"
    viewBox="0 0 100 100"
    role="img"
    aria-label="Circular mark on the preview"
  >
    <circle
      cx="45"
      cy="45"
      r="20"
      fill="currentColor"
    />
    <rect
      x={crop.x}
      y={crop.y}
      width={crop.width}
      height={crop.height}
      stroke="currentColor"
      fill="none"
    />
  </svg>
</ImageCropper>
<output>Left {crop.x}%, top {crop.y}%, width {crop.width}%, height {crop.height}%</output>
<button
  type="button"
  onclick={() => (crop = { ...start })}>Reset crop</button
>
```

## Accessibility

- `role="application"` intentionally shifts screen readers out of browse mode for custom widgets. Use it only when genuinely needed.
- `aria-label` must be descriptive and localized.
- Arrow keys move the rectangle. Alt with an arrow resizes it. Shift multiplies the step by ten. Home and End align the selection with the left and right edges.
- The cropper ignores cancelled keys, input composition, and keys from child controls. Use `aria-disabled="true"` to suspend keyboard edits and disable any pointer controls in your application.

References:

- WAI-ARIA `application` role: https://www.w3.org/TR/wai-aria-1.2/#application

## Related components

- `ImageFileInput` - select and preview an image file.
- `Image` - display an image without editing.
- `SignaturePad` - capture a handwritten signature.

---

Lily™ and Lily Design System™ are trademarks.
