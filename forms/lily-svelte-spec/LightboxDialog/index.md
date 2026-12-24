# LightboxDialog

LightboxDialog is a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery.

**Status:** experimental — added 2026-12-09; not yet exercised with a screen reader.

## Implementation Notes

- Renders, while open, a `<dialog>` holding `lightbox-dialog-close`, a `lightbox-dialog-figure` with the picture and an optional `lightbox-dialog-caption`, then optional `lightbox-dialog-previous` and `lightbox-dialog-next` buttons
- Opens with `showModal()`: the page behind is inert, Tab stays inside, Escape closes, and focus returns to the opener
- Previous and next only report; the consumer swaps the picture and the label, and decides whether to wrap round at the ends
- Arrow keys inside a text field or editable caption move the caret. Outside those controls, horizontal arrows navigate the gallery.
- Supply the full-size picture as the dialog content.

## Props

- `label`: string (required) -- the dialog's name, such as "Harbour at dawn, photo 3 of 12"
- `closeLabel`: string (required) -- the close button's text, such as "Close"
- `open`: boolean (default: false, bindable) -- the dialog is open. Web Components: the `open` attribute. Angular: `[(open)]`. Blazor: `@bind-Open`
- `previousLabel`: string (optional) -- a previous button with this text, and ArrowLeft (ArrowRight in right-to-left), call `onPrevious`
- `nextLabel`: string (optional) -- a next button with this text, and ArrowRight (ArrowLeft in right-to-left), call `onNext`
- `onPrevious`, `onNext`: callbacks (optional) -- show the previous or next picture by changing the children and `label`. Web Components and HTML: `previous` and `next` events. Angular: `previous` and `next` outputs. Blazor: `OnPrevious` and `OnNext`
- `children`: slot (required) -- the picture, such as an `<img alt>` or a `picture`
- `caption`: slot (optional) -- the caption, in a `<figcaption>`. Web Components: a child with the `caption` attribute. Angular: `[caption]`. Nunjucks: `captionHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<dialog>`
- Closing (fixed): the close button and Escape close it and set `open` to false; a click outside does not, unless the consumer passes `closedby="any"`.

## Usage

```svelte
<script lang="ts">
  import LightboxDialog from "./LightboxDialog.svelte";
  let open = $state(false);
  let index = $state(0);
  const photos = [
    { thumb: "/lake-small.jpg", src: "/lake.jpg", alt: "A lake at sunrise", caption: "Morning" },
    { thumb: "/hill-small.jpg", src: "/hill.jpg", alt: "A hillside at sunset", caption: "Evening" },
  ];
</script>

<button
  type="button"
  onclick={() => (open = true)}
>
  <img
    src={photos[index].thumb}
    alt={photos[index].alt}
  />
</button>

<LightboxDialog
  bind:open
  label={`${photos[index].alt}, photo ${index + 1} of ${photos.length}`}
  closeLabel="Close"
  previousLabel="Previous photo"
  nextLabel="Next photo"
  onPrevious={() => (index = (index + photos.length - 1) % photos.length)}
  onNext={() => (index = (index + 1) % photos.length)}
>
  <img
    src={photos[index].src}
    alt={photos[index].alt}
  />
  {#snippet caption()}{photos[index].caption}{/snippet}
</LightboxDialog>
```

## Keyboard Interactions

- Tab and Shift+Tab: move between the close, previous and next buttons; focus stays in the dialog
- Escape: close; focus returns to the element that opened it
- ArrowLeft and ArrowRight: the previous and next picture, swapped in right-to-left; Alt, Ctrl and Meta arrows are left to the browser
- Enter or Space on a button: close, previous or next

## ARIA

- A native `<dialog>` opened with `showModal()`, named by `label`, with `aria-modal="true"`: the page behind is inert
- The picture is the consumer's, with its own text alternative; the caption is a `<figcaption>` in a `<figure>`
- The close button comes first, so it takes focus when the dialog opens
- Changing `label` with the picture tells a screen reader which picture is shown

## When to Use

- A picture whose detail matters, shown small on the page: a gallery, a product photo, a diagram, a scan.
- **Prominence:** a modal, like `dialog`: only ever opened by the person.

## When Not to Use

- A picture that is readable where it is: show it at that size, with `figure` or `picture`.
- A slideshow on the page itself: use `carousel`.
- **Misuse:** opening a lightbox by itself, or putting a form or a long text in one; use `dialog` for those.

## Headless

This headless component renders a `<dialog>`. It ships no CSS, no picture and no text.

## Styles

The consumer provides all CSS styling. Hooks: `.lightbox-dialog`, `.lightbox-dialog::backdrop`, `.lightbox-dialog-close`, `.lightbox-dialog-figure`, `.lightbox-dialog-caption`, `.lightbox-dialog-previous`, `.lightbox-dialog-next`. Fit the picture with `max-inline-size: 100%` and `max-block-size` in `dvh`, keeping its ratio.

## Testing

- A modal `<dialog>` named by `label`, with the close button first
- Close and Escape close it; previous and next, and the arrows, call their callbacks; right-to-left swaps the arrows
- No previous or next button without its label; modifier arrows are ignored

## Known limitations

- Not yet checked with a screen reader.
- No zoom, pan or swipe: a large picture can scroll inside the dialog in the consumer's CSS, and the browser's own zoom still works.
- At the first or last picture, wrap round or leave out `previousLabel` or `nextLabel`. A missing or blank label omits that button and its arrow shortcut. Never disable the button that has focus, which would lose it.

### Disabled controls

The close, previous and next buttons are never disabled. Leave a button out instead of disabling it.

## References

- AGENTS/headless.md
- WAI-ARIA Authoring Practices, Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

---

Lily™ and Lily Design System™ are trademarks.
