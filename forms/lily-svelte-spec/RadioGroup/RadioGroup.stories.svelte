<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RadioGroup from "./RadioGroup.svelte";
    import RadioInput from "../RadioInput/RadioInput.svelte";
    const { Story } = defineMeta({ title: "Headless/RadioGroup", component: RadioGroup });
</script>

<script lang="ts">
    const options = [
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express" },
        { value: "overnight", label: "Overnight" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Shipping speed" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Standard" });
        const second = canvas.getByRole("radio", { name: "Express" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <RadioGroup>
        <legend>Shipping speed</legend>
        {#each options as option (option.value)}
            <label>
                <RadioInput
                    name="shipping"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </RadioGroup>
</Story>
