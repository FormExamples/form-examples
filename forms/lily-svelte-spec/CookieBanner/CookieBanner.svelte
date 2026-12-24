<script lang="ts">
    // CookieBanner component
    //
    // A labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons. A
    // choice sets decision, calls onDecision, hides the question and shows and focuses the matching confirmation. It
    // stores nothing and sets no cookie.
    //
    // Props:
    //   label, acceptLabel, rejectLabel — string, required.
    //   decision — "accepted" | "rejected" | undefined, bindable.
    //   onDecision — (decision) => void, optional.
    //   hideLabel — string, optional. A hide button after a choice.
    //   hidden — boolean, bindable.
    //   children — the question. accepted, rejected — Snippets, the confirmations.
    //
    // References:
    //   - GOV.UK Design System, "Cookie banner"

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { tick } from "svelte";
    import { responseFocus } from "../PageFeedback/response-focus";
    import { warnMissingName } from "../dev-warning";

    export type CookieDecision = "accepted" | "rejected";

    let {
        class: className = "",
        label,
        acceptLabel,
        rejectLabel,
        decision = $bindable(undefined),
        onDecision = undefined,
        hideLabel = undefined,
        hidden = $bindable(false),
        children,
        accepted = undefined,
        rejected = undefined,
        ...restProps
    }: {
        /** The region's name. */
        label: string;
        /** The accept button's text. */
        acceptLabel: string;
        /** The reject button's text. */
        rejectLabel: string;
        /** The choice made in this banner. Bindable. */
        decision?: CookieDecision;
        /** Called when the person chooses. */
        onDecision?: (decision: CookieDecision) => void;
        /** After a choice, a button with this text hides the banner. */
        hideLabel?: string;
        /** The banner is hidden. Bindable. */
        hidden?: boolean;
        /** The question. */
        children: Snippet;
        /** Shown, and focused, after accepting. */
        accepted?: Snippet;
        /** Shown, and focused, after rejecting. */
        rejected?: Snippet;
    } & Omit<
        SvelteHTMLElements["section"],
        | "label"
        | "acceptLabel"
        | "rejectLabel"
        | "decision"
        | "onDecision"
        | "hideLabel"
        | "hidden"
        | "children"
        | "accepted"
        | "rejected"
    > = $props();

    $effect(() =>
        warnMissingName(
            "CookieBanner",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let acceptedEl = $state<HTMLDivElement>();
    let rejectedEl = $state<HTMLDivElement>();

    async function choose(next: CookieDecision): Promise<void> {
        if (hidden || decision !== undefined) return;
        const response = next === "accepted" ? acceptedEl : rejectedEl;
        const focus = responseFocus(response);

        decision = next;
        onDecision?.(next);
        await tick();

        if (decision === next) focus?.();
    }
</script>

<!-- CookieBanner.svelte -->
<section
    class={["cookie-banner", className]}
    aria-label={label}
    data-decision={decision}
    {hidden}
    {...restProps}
>
    <div
        class="cookie-banner-question"
        hidden={decision !== undefined}
    >
        {@render children?.()}
        <div class="cookie-banner-actions">
            <button
                type="button"
                class="cookie-banner-accept"
                onclick={() => choose("accepted")}>{acceptLabel}</button
            >
            <button
                type="button"
                class="cookie-banner-reject"
                onclick={() => choose("rejected")}>{rejectLabel}</button
            >
        </div>
    </div>
    <div
        bind:this={acceptedEl}
        class="cookie-banner-accepted"
        tabindex="-1"
        hidden={decision !== "accepted"}
    >
        {@render accepted?.()}
    </div>
    <div
        bind:this={rejectedEl}
        class="cookie-banner-rejected"
        tabindex="-1"
        hidden={decision !== "rejected"}
    >
        {@render rejected?.()}
    </div>
    {#if hideLabel?.trim()}
        <button
            type="button"
            class="cookie-banner-hide"
            hidden={decision === undefined}
            onclick={() => {
                if (decision !== undefined) hidden = true;
            }}>{hideLabel}</button
        >
    {/if}
</section>
