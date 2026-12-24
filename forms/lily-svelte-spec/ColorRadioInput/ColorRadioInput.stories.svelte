<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ColorRadioInput from "./ColorRadioInput.svelte";

    import ColorRadioGroup from "../ColorRadioGroup/ColorRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/ColorRadioInput",
        component: ColorRadioInput,
    });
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
        const initial = canvas.getByRole("radio", { name: "Green" });
        const other = canvas.getByRole("radio", { name: "Blue" });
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
        <ColorRadioGroup>
            <legend>Cover colour</legend>
            {#each options as option (option.value)}
                <label>
                    <ColorRadioInput
                        name="cover"
                        color={option.value}
                        checked={option.value === "#007f3b"}
                    />
                    {option.label}
                </label>
            {/each}
        </ColorRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
