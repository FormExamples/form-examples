# SignaturePad

Group a typed signature, an optional drawing surface and a statement of what the signer confirms.

## What it is

`SignaturePad` renders a named group. Supply `typedNameLabel` to include a native text input that works with a keyboard. You can also supply a drawing surface as a child. Your application handles drawing, storage and the decision to record a signature.

## What it does

- Shows the attestation first and uses it as the group's accessible description. Additional IDs in `aria-describedby` follow it in reading order, with duplicates removed.
- Updates `bind:typedName` as the user types. Resetting the form restores the initial name. The application handles clearing its own drawing surface.
- Shows the outcome using your words. Typing a name leaves the outcome unchanged.

## When to use it

Use it when someone can sign by typing their name or when you need to display how a signature was recorded.

## When not to use it

Use `CheckboxInput` for a simple acknowledgement or `ImageFileInput` for uploading an existing image.

## How to use it

Provide a localized group label, the statement the user is signing and a label for the name field. Give the field a `name` to include it in a form submission.

## Props

- `label` — required accessible name for the group.
- `attestation` — text explaining what the signer confirms.
- `typedNameLabel` — visible label that enables the typed signature field.
- `typedName` — bindable string, initially empty by default.
- `name` — form field name for the typed signature.
- `children` — optional Svelte snippet for your drawing surface and controls.
- `outcome` — one of `signed`, `declined`, `unable`, `verbal`, `on-paper`, `pending` or `revoked`. Also exposed as `data-outcome`.
- `outcomeLabel` — supply visible wording whenever you set an outcome.
- `class` — additional classes for the group. Other HTML attributes pass through to the group.

## Usage

### Type a name

```svelte
<script lang="ts">
  import SignaturePad from "./SignaturePad.svelte";
  let typedName = $state("");
</script>

<form>
  <SignaturePad
    label="Receipt"
    attestation="I received the parcel."
    typedNameLabel="Your full name"
    name="signer"
    bind:typedName
  />
  <button
    type="reset"
    disabled={!typedName}>Clear</button
  >
</form>
```

### Offer a keyboard alternative alongside a drawing surface

The application supplies the canvas drawing handlers.

```svelte
<script lang="ts">
  import SignaturePad from "./SignaturePad.svelte";
  let canvas = $state<HTMLCanvasElement>();
  function clear() {
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }
</script>

<SignaturePad
  label="Receipt"
  attestation="I received the parcel."
  typedNameLabel="Or type your name"
>
  <canvas
    bind:this={canvas}
    aria-label="Draw your signature"
    width="400"
    height="150"
  ></canvas>
  <button
    type="button"
    onclick={clear}>Clear drawing</button
  >
</SignaturePad>
```

### Show an outcome

```svelte
<script lang="ts">
  import SignaturePad from "./SignaturePad.svelte";
</script>

<SignaturePad
  label="Receipt"
  outcome="on-paper"
  outcomeLabel="Signed on paper"
/>
```

## Accessibility

The [group role](https://www.w3.org/TR/wai-aria-1.2/#group) lets screen reader users keep their usual navigation keys. Make sure the entire signing process works without drawing. Give any custom drawing controls accessible names and keyboard support.

## Related components

- `CheckboxInput` for acknowledgements.
- `TextInput` for an ordinary name field.
- `ImageFileInput` for an uploaded image.

---

Lily™ and Lily Design System™ are trademarks.
