<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NetPromoterScoreRadioGroup from "./NetPromoterScoreRadioGroup.svelte";
    import NetPromoterScoreRadioInput from "../NetPromoterScoreRadioInput/NetPromoterScoreRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/NetPromoterScoreRadioGroup",
        component: NetPromoterScoreRadioGroup,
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
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", {
            name: "How likely are you to recommend us?",
        });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "0 — Not at all likely" });
        const second = canvas.getByRole("radio", { name: "1" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <NetPromoterScoreRadioGroup>
        <legend>How likely are you to recommend us?</legend>
        {#each options as option (option.value)}
            <label>
                <NetPromoterScoreRadioInput
                    name="score"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </NetPromoterScoreRadioGroup>
</Story>
