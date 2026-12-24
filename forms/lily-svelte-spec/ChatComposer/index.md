# ChatComposer

A headless wrapper for a chat input form with a text area that grows with its content, sends on Enter, and turns its send button into a stop button while a reply is in progress.

## Canonical documentation

See [components/chat-composer/index.md](../../../components/chat-composer/index.md) for the full component documentation: keyboard, ARIA, props and guidance.

## Usage

```svelte
<script lang="ts">
  import ChatComposer from "./ChatComposer.svelte";
  let draft = $state("");
  let replying = $state(false);
  let lastMessage = $state("");
  function send(text: string) {
    lastMessage = text;
    draft = "";
    replying = true;
  }
  function cancel() {
    replying = false;
  }
</script>

<ChatComposer
  label="Message"
  sendLabel="Send"
  stopLabel="Stop"
  bind:value={draft}
  busy={replying}
  onSend={send}
  onStop={cancel}
/>
<p role="status">{lastMessage}</p>
```

## Contract

Enter and the Send button use the same native form validation, including required fields in the children snippet. A form `onsubmit` handler can call `event.preventDefault()` to stop `onSend`. Shift+Enter inserts a line break. Enter during composition or a held Enter key does not send another message.

The component keeps the draft after sending. Clear it in `onSend` when appropriate. Resetting the form restores its initial text. During a reply the same button stops the reply, even with an empty draft.

---

Lily™ and Lily Design System™ are trademarks.
