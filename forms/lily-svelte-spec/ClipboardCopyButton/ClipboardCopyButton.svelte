<script lang="ts">
    // ClipboardCopyButton component
    //
    // A headless button that copies specified text to the system clipboard
    // using the Clipboard API. It tracks a `copied` state that
    // resets after `duration` milliseconds (2 seconds by default) and exposes it via a `data-copied` attribute for
    // CSS-based feedback. Commonly used for copy-to-clipboard buttons on code
    // snippets, URLs, or shareable content.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   text — string, optional. The text to copy to the clipboard; required unless copy is given.
    //   copy — () => string | Promise<string>, optional. Returns the text at click time (renew a session, then copy
    //     the latest text); wins over text.
    //   fallback — HTMLElement, optional. When the copy fails (no Clipboard API, permission refused, copy threw), its
    //     text is selected so the person can copy it by hand (Ctrl+C or Cmd+C).
    //   duration — number, default 2000. Milliseconds data-copied stays "true" after a copy.
    //   label — string, required. Accessible label for the copy button via aria-label.
    //   onsuccess — () => void, default undefined. Callback invoked after a successful copy.
    //   onerror — (error: unknown) => void, default undefined. Callback invoked if the copy fails.
    //   children — Snippet, default undefined. Optional custom button content.
    //   ...restProps — additional HTML attributes spread onto the <button>.
    //
    // Syntax:
    //   <ClipboardCopyButton text="https://example.com" label="Copy link" />
    //
    // Examples:
    //   <!-- Copy button with custom content and success callback -->
    //   <ClipboardCopyButton text={code} label="Copy code" onsuccess={handleCopied}>
    //     Copy to clipboard
    //   </ClipboardCopyButton>
    //
    // Keyboard:
    //   - Enter: Activate the copy button (native button behavior)
    //   - Space: Activate the copy button (native button behavior)
    //
    // Accessibility:
    //   - Implicit button role from the <button> element
    //   - aria-label describes the copy action for screen readers
    //   - data-copied attribute reflects "true" or "false" for CSS-based visual feedback
    //
    // Internationalization:
    //   - The label prop provides the accessible name; no hardcoded strings
    //   - Button content is provided through the children snippet
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - The copied state resets after `duration` ms; the timer is replaced by a new copy and cleared on unmount
    //     (unused means free)
    //   - Consumer can use [data-copied="true"] CSS selector for feedback styling
    //
    // References:
    //   - Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { selectText } from "../select-text";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        text = undefined,
        copy = undefined,
        fallback = undefined,
        duration = 2000,
        label,
        onclick,
        onsuccess = undefined,
        onerror = undefined,
        children = undefined,
        ...restProps
    }: {
        /** The text to copy to the clipboard; required unless `copy` is given */
        text?: string;
        /** Returns the text to copy at click time, after any work it needs (wins over `text`) */
        copy?: () => string | Promise<string>;
        /** An element whose text is selected for a manual copy when the copy fails */
        fallback?: HTMLElement | null;
        /** Milliseconds `data-copied` stays "true" after a copy (default 2000) */
        duration?: number;
        /** Accessible label for the copy button */
        label: string;
        /** Callback on successful copy */
        onsuccess?: () => void;
        /** Callback on failed copy */
        onerror?: (error: unknown) => void;
        /** Optional button content (defaults to empty) */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["button"],
        "text" | "copy" | "fallback" | "duration" | "label" | "onsuccess" | "onerror" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "ClipboardCopyButton",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let copied = $state(false);
    let timer: ReturnType<typeof setTimeout> | undefined;

    let request = 0;
    $effect(() => () => {
        request++;
        clearTimeout(timer);
    });

    async function handleClick(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
        if (event.currentTarget.matches(":disabled")) return;
        onclick?.(event);
        if (event.defaultPrevented) return;

        const current = ++request;
        clearTimeout(timer);
        copied = false;
        try {
            // Write synchronous text during user activation. A slow provider can
            // be superseded by another click or by unmounting the button.
            const source = copy ? copy() : text;
            const content = typeof source === "string" ? source : await source;
            if (current !== request) return;
            if (typeof content !== "string") {
                throw new TypeError(
                    "ClipboardCopyButton requires text or a copy function returning text",
                );
            }
            await navigator.clipboard.writeText(content);
        } catch (error) {
            if (current !== request) return;
            if (fallback) selectText(fallback);
            onerror?.(error);
            return;
        }

        // A write already sent to the browser cannot be cancelled.
        if (current !== request) return;
        copied = true;
        timer = setTimeout(() => (copied = false), duration);
        onsuccess?.();
    }
</script>

<!-- ClipboardCopyButton.svelte -->
<button
    class={["clipboard-copy-button", className]}
    type="button"
    aria-label={label}
    data-copied={copied}
    onclick={handleClick}
    {...restProps}
>
    {#if children}
        {@render children()}
    {/if}
</button>
