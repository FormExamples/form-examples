<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedOrangeYellowGreenBlueRadioInput from "./RedOrangeYellowGreenBlueRadioInput.svelte";

    import RedOrangeYellowGreenBlueRadioGroup from "../RedOrangeYellowGreenBlueRadioGroup/RedOrangeYellowGreenBlueRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedOrangeYellowGreenBlueRadioInput",
        component: RedOrangeYellowGreenBlueRadioInput,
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
        const initial = canvas.getByRole("radio", { name: "Medium" });
        const other = canvas.getByRole("radio", { name: "Critical" });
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
        <RedOrangeYellowGreenBlueRadioGroup>
            <legend>Issue priority</legend>
            {#each options as option (option.value)}
                <label>
                    <RedOrangeYellowGreenBlueRadioInput
                        name="priority"
                        value={option.value}
                        checked={option.value === "yellow"}
                    />
                    {option.label}
                </label>
            {/each}
        </RedOrangeYellowGreenBlueRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
