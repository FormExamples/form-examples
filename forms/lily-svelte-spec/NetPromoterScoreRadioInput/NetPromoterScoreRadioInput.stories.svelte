<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NetPromoterScoreRadioInput from "./NetPromoterScoreRadioInput.svelte";

    import NetPromoterScoreRadioGroup from "../NetPromoterScoreRadioGroup/NetPromoterScoreRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/NetPromoterScoreRadioInput",
        component: NetPromoterScoreRadioInput,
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
        const initial = canvas.getByRole("radio", { name: "5" });
        const other = canvas.getByRole("radio", { name: "0 — Not at all likely" });
        await expect(initial).toHaveAttribute("type", "radio");
        await expect(initial).toBeChecked();
        await userEvent.click(other);
        await expect(initial).not.toBeChecked();
        await expect(other).toBeChecked();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(initial).toBeChecked();
        await expect(other).not.toBeChecked();
    }}
>
    <form>
        <NetPromoterScoreRadioGroup>
            <legend>How likely are you to recommend us?</legend>
            {#each options as option (option.value)}
                <label>
                    <NetPromoterScoreRadioInput
                        name="score"
                        value={option.value}
                        checked={option.value === "5"}
                    />
                    {option.label}
                </label>
            {/each}
        </NetPromoterScoreRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
