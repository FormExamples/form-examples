<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { resetEdits } from "../Form/isolated-reset";
    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    // PinInputDiv component
    //
    // A headless PIN input that renders a group of single-character numeric inputs
    // for entering PINs, verification codes, or one-time passwords (OTPs). Each
    // digit occupies its own input field, creating a segmented entry experience that
    // communicates the expected code length. Focus auto-advances on digit entry and
    // retreats on Backspace. Commonly used in two-factor authentication, SMS
    // verification, and secure PIN entry interfaces.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — accessible group name unless aria-labelledby supplies it.
    //   length — number, default 4. Number of digit inputs to render.
    //   digitLabel — (position, length) => string, optional. Each input's accessible name; defaults to `label`.
    //   value — string, default "". Bindable combined string of all entered digits.
    //   disabled — boolean, default false. Whether all inputs are disabled.
    //   ...restProps — additional HTML attributes spread onto the group <div>.
    //
    // Syntax:
    //   <PinInputDiv label="Enter PIN" bind:value />
    //
    // Examples:
    //   <!-- 4-digit PIN input -->
    //   <PinInputDiv label="Enter PIN" bind:value={pin} />
    //
    //   <!-- 6-digit verification code -->
    //   <PinInputDiv label="Verification Code" length={6} bind:value={code} />
    //
    //   <!-- Disabled PIN input -->
    //   <PinInputDiv label="Locked PIN" disabled />
    //
    // Keyboard:
    //   - Digit entry or paste: fills consecutive boxes and advances focus
    //   - Backspace: clears current digit or moves to previous input if empty
    //   - ArrowLeft: focuses previous input
    //   - ArrowRight: focuses next input
    //   - Tab: standard tab navigation in/out of the group
    //
    // Accessibility:
    //   - role="group" with aria-label on the container identifies the PIN group
    //   - Each input is named by `digitLabel(position, length)` when given (e.g. "Digit 2 of 4"), else by `label`
    //   - inputmode="numeric" ensures numeric keyboard on mobile devices
    //   - maxlength="1" restricts each input to a single character
    //
    // Internationalization:
    //   - The label prop is consumer-provided for the group name
    //   - Each digit's name comes from the consumer's `digitLabel`; without it the group `label` is used. No English default
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Only accepts numeric characters (0-9); non-numeric input is rejected
    //   - A new value replaces the displayed digits. A shorter length removes trailing slots.
    //
    // References:
    //   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

    let {
        class: className = "",
        label = undefined,
        length = 4,
        digitLabel,
        value = $bindable(""),
        disabled = false,
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        /** Number of digit inputs to render */
        length?: number;
        /**
         * Each digit input's accessible name, e.g. (n, of) => `Digit ${n} of ${of}`.
         * Without it each input is named by `label`: no English default.
         */
        digitLabel?: (position: number, length: number) => string;
        /** Combined string of all entered digits, bindable */
        value?: string;
        /** Whether all inputs are disabled */
        disabled?: boolean;
        /** Additional HTML attributes */
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "length" | "digitLabel" | "value" | "disabled"
    > = $props();

    $effect(() =>
        warnMissingName(
            "PinInputDiv",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    // Seed the boxes from the bound value and preserve their positions when resized.
    const count = $derived(Number.isFinite(length) ? Math.max(0, Math.trunc(length)) : 4);
    const groupLabel = $derived(resolveLabel(label, restProps["aria-label"]));
    const initial = untrack(() => value);
    let digits = $state.raw(untrack(() => slots(initial, count)));
    let inputRefs: HTMLInputElement[] = $state([]);
    let root: HTMLDivElement | undefined = $state();

    function slots(source: string | string[], size: number): string[] {
        return Array.from({ length: size }, (_, i) =>
            /^[0-9]$/.test(source[i] ?? "") ? source[i] : "",
        );
    }

    function update(next: string[]) {
        digits = next;
        const combined = next.join("");
        if (combined !== value) value = combined;
    }

    // A bound string can't represent holes. Keep the position of a digit entered
    // out of order when the parent echoes that string back to us.
    $effect.pre(() => {
        const source = value;
        const size = count;
        const current = untrack(() => digits);
        if (source !== current.join("")) update(slots(source, size));
        else if (size !== current.length) update(slots(current, size));
    });

    const edits = resetEdits<number>();
    $effect(() => {
        const form = root?.closest("form");
        if (!form) return;
        return edits.listen(form, (changed) => {
            const restored = slots(initial, count);
            // A paste can replace several boxes before the deferred reset runs.
            for (const index of changed) {
                if (index < count) restored[index] = digits[index];
            }
            update(restored);
            // A native reset can clear even a box whose state didn't change.
            restored.forEach((digit, i) => {
                inputRefs[i].value = digit;
            });
        });
    });

    function enter(index: number, text: string) {
        const next = digits.slice();
        const inserted = text.slice(0, count - index);
        // Deleting a digit is an edit of one box.
        for (let i = 0; i < Math.max(1, inserted.length); i++) {
            edits.record(index + i);
            next[index + i] = inserted[i] ?? "";
        }
        update(next);
        if (inserted) inputRefs[Math.min(index + inserted.length, count - 1)]?.focus();
    }

    function handleInput(index: number, field: HTMLInputElement) {
        if (disabled || field.matches(":disabled") || !/^[0-9]*$/.test(field.value)) {
            field.value = digits[index];
            return;
        }
        const text = field.value;
        // Some autofill tools write the entire code into a single field.
        if (text.length > 1) field.value = text[0];
        enter(index, text);
    }

    function handlePaste(index: number, event: ClipboardEvent) {
        if (disabled || event.defaultPrevented || !event.clipboardData) return;
        if ((event.currentTarget as HTMLInputElement).matches(":disabled")) return;
        const text = event.clipboardData.getData("text/plain").trim();
        event.preventDefault();
        if (/^[0-9]+$/.test(text)) enter(index, text);
    }

    function handleKeydown(index: number, event: KeyboardEvent) {
        if (disabled || event.defaultPrevented || event.isComposing || event.keyCode === 229)
            return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const field = event.currentTarget as HTMLInputElement;
        if (field.matches(":disabled")) return;
        if (event.key === "Backspace") {
            event.preventDefault();
            const target = !digits[index] && index > 0 ? index - 1 : index;
            enter(target, "");
            if (target !== index) inputRefs[target]?.focus();
            return;
        }
        if (event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        const rtl = field.ownerDocument.defaultView?.getComputedStyle(field).direction === "rtl";
        const next = index + ((event.key === "ArrowLeft") === rtl ? 1 : -1);
        if (next >= 0 && next < count) {
            event.preventDefault();
            inputRefs[next]?.focus();
        }
    }
</script>

<!-- PinInputDiv.svelte -->
<div
    bind:this={root}
    class={["pin-input-div", className]}
    role="group"
    {...restProps}
    aria-label={groupLabel}
>
    {#each digits as digit, index}
        {@const name = resolveLabel(groupLabel, digitLabel?.(index + 1, count))}
        <input
            bind:this={inputRefs[index]}
            type="text"
            inputmode="numeric"
            maxlength="1"
            aria-labelledby={name ? undefined : restProps["aria-labelledby"]}
            aria-label={name}
            value={digit}
            {disabled}
            onfocus={(e) => e.currentTarget.select()}
            oninput={(e) => handleInput(index, e.currentTarget)}
            onpaste={(e) => handlePaste(index, e)}
            onkeydown={(e) => handleKeydown(index, e)}
        />
    {/each}
</div>
