<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ColorRadioGroup from "./ColorRadioGroup.svelte";
    import ColorRadioInput from "../ColorRadioInput/ColorRadioInput.svelte";
    const { Story } = defineMeta({ title: "Headless/ColorRadioGroup", component: ColorRadioGroup });
</script>

<script lang="ts">
    const options = [
        { value: "#005eb8", label: "Blue" },
        { value: "#007f3b", label: "Green" },
        { value: "#702082", label: "Purple" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("radiogroup", { name: "Cover colour" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Blue" });
        const second = canvas.getByRole("radio", { name: "Green" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <ColorRadioGroup>
        <legend>Cover colour</legend>
        {#each options as option (option.value)}
            <label>
                <ColorRadioInput
                    name="cover"
                    color={option.value}
                    checked={option.value === options[0].value}
                />
                {option.label}
            </label>
        {/each}
    </ColorRadioGroup>
</Story>
