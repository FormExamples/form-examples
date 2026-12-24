<script lang="ts">
    // PageFeedback component
    //
    // a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up. Answering sets answer, calls onAnswer, hides the question and shows and focuses the matching response.
    // It sends nothing. See components/page-feedback/AGENTS.md.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { tick } from "svelte";
    import { responseFocus } from "./response-focus";
    import { warnMissingName } from "../dev-warning";

    export type PageFeedbackAnswer = "yes" | "no";

    let {
        class: className = "",
        label,
        yesLabel,
        noLabel,
        answer = $bindable(undefined),
        onAnswer = undefined,
        children,
        yesResponse = undefined,
        noResponse = undefined,
        ...restProps
    }: {
        /** The region's name. */
        label: string;
        /** The yes button's text. */
        yesLabel: string;
        /** The no button's text. */
        noLabel: string;
        /** The answer given. Bindable. */
        answer?: PageFeedbackAnswer;
        /** Called with the answer. */
        onAnswer?: (answer: PageFeedbackAnswer) => void;
        /** The question. */
        children: Snippet;
        /** Shown, and focused, after "yes". */
        yesResponse?: Snippet;
        /** Shown, and focused, after "no". */
        noResponse?: Snippet;
    } & Omit<
        SvelteHTMLElements["section"],
        | "label"
        | "yesLabel"
        | "noLabel"
        | "answer"
        | "onAnswer"
        | "children"
        | "yesResponse"
        | "noResponse"
    > = $props();

    $effect(() =>
        warnMissingName(
            "PageFeedback",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let yesEl = $state<HTMLDivElement>();
    let noEl = $state<HTMLDivElement>();

    async function choose(next: PageFeedbackAnswer): Promise<void> {
        if (restProps.hidden || answer !== undefined) return;
        const response = next === "yes" ? yesEl : noEl;
        const focus = responseFocus(response);

        answer = next;
        onAnswer?.(next);
        await tick();

        if (answer === next) focus?.();
    }
</script>

<!-- PageFeedback.svelte -->
<section
    class={["page-feedback", className]}
    aria-label={label}
    data-answer={answer}
    {...restProps}
>
    <div
        class="page-feedback-question"
        hidden={answer !== undefined}
    >
        {@render children?.()}
        <div class="page-feedback-actions">
            <button
                type="button"
                class="page-feedback-yes"
                onclick={() => choose("yes")}>{yesLabel}</button
            >
            <button
                type="button"
                class="page-feedback-no"
                onclick={() => choose("no")}>{noLabel}</button
            >
        </div>
    </div>
    <div
        bind:this={yesEl}
        class="page-feedback-yes-response"
        tabindex="-1"
        hidden={answer !== "yes"}
    >
        {@render yesResponse?.()}
    </div>
    <div
        bind:this={noEl}
        class="page-feedback-no-response"
        tabindex="-1"
        hidden={answer !== "no"}
    >
        {@render noResponse?.()}
    </div>
</section>
