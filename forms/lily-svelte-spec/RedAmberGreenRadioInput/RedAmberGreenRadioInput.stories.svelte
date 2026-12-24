<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedAmberGreenRadioInput from "./RedAmberGreenRadioInput.svelte";

    import RedAmberGreenRadioGroup from "../RedAmberGreenRadioGroup/RedAmberGreenRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedAmberGreenRadioInput",
        component: RedAmberGreenRadioInput,
    });
</script>

<script lang="ts">
    const options = [
        { value: "red", label: "Blocked" },
        { value: "amber", label: "At risk" },
        { value: "green", label: "On track" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const initial = canvas.getByRole("radio", { name: "At risk" });
        const other = canvas.getByRole("radio", { name: "Blocked" });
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
        <RedAmberGreenRadioGroup>
            <legend>Project status</legend>
            {#each options as option (option.value)}
                <label>
                    <RedAmberGreenRadioInput
                        name="status"
                        value={option.value}
                        checked={option.value === "amber"}
                    />
                    {option.label}
                </label>
            {/each}
        </RedAmberGreenRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
