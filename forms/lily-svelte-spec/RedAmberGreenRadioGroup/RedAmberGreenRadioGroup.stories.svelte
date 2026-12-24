<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RedAmberGreenRadioGroup from "./RedAmberGreenRadioGroup.svelte";
    import RedAmberGreenRadioInput from "../RedAmberGreenRadioInput/RedAmberGreenRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/RedAmberGreenRadioGroup",
        component: RedAmberGreenRadioGroup,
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
        const group = canvas.getByRole("radiogroup", { name: "Project status" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Blocked" });
        const second = canvas.getByRole("radio", { name: "At risk" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <RedAmberGreenRadioGroup>
        <legend>Project status</legend>
        {#each options as option (option.value)}
            <label>
                <RedAmberGreenRadioInput
                    name="status"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </RedAmberGreenRadioGroup>
</Story>
