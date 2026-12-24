<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedOrangeYellowGreenBlueRadioGroup from "./RedOrangeYellowGreenBlueRadioGroup.svelte";
    import RedOrangeYellowGreenBlueRadioInput from "../RedOrangeYellowGreenBlueRadioInput/RedOrangeYellowGreenBlueRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedOrangeYellowGreenBlueRadioGroup",
        component: RedOrangeYellowGreenBlueRadioGroup,
    });
</script>

<script lang="ts">
    const options = [
        { value: "red", label: "Critical" },
        { value: "orange", label: "High" },
        { value: "yellow", label: "Medium" },
        { value: "green", label: "Low" },
        { value: "blue", label: "Informational" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Issue priority" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Critical" });
        const second = canvas.getByRole("radio", { name: "High" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <RedOrangeYellowGreenBlueRadioGroup>
        <legend>Issue priority</legend>
        {#each options as option (option.value)}
            <label>
                <RedOrangeYellowGreenBlueRadioInput
                    name="priority"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </RedOrangeYellowGreenBlueRadioGroup>
</Story>
