<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NetPromoterScoreView from "./NetPromoterScoreView.svelte";
    import NetPromoterScoreRadioGroup from "../NetPromoterScoreRadioGroup/NetPromoterScoreRadioGroup.svelte";
    import NetPromoterScoreRadioInput from "../NetPromoterScoreRadioInput/NetPromoterScoreRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/NetPromoterScoreView",
        component: NetPromoterScoreView,
    });
</script>

<script lang="ts">
    const options = [
        { value: "0", label: "0 — Not at all likely" },
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
        { value: "4", label: "4" },
        { value: "5", label: "5" },
        { value: "6", label: "6" },
        { value: "7", label: "7" },
        { value: "8", label: "8" },
        { value: "9", label: "9" },
        { value: "10", label: "10 — Extremely likely" },
    ];
    let selection = $state<(typeof options)[number]>();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("radio", { name: "0 — Not at all likely" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("0");
    }}
>
    <NetPromoterScoreRadioGroup>
        <legend>How likely are you to recommend us?</legend>
        {#each options as option (option.value)}
            <label>
                <NetPromoterScoreRadioInput
                    name="score"
                    value={option.value}
                    checked={selection?.value === option.value}
                    onchange={() => (selection = option)}
                />
                {option.label}
            </label>
        {/each}
    </NetPromoterScoreRadioGroup>
    <div role="status">
        {#if selection}<p>Recommendation score <NetPromoterScoreView value={selection.value} /></p>
        {/if}
    </div>
</Story>
