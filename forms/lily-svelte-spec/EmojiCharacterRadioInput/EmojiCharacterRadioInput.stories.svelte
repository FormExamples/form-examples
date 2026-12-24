<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import EmojiCharacterRadioInput from "./EmojiCharacterRadioInput.svelte";

    import EmojiCharacterRadioGroup from "../EmojiCharacterRadioGroup/EmojiCharacterRadioGroup.svelte";
    const { Story } = defineMeta({
        title: "Headless/EmojiCharacterRadioInput",
        component: EmojiCharacterRadioInput,
    });
</script>

<script lang="ts">
    const options = [
        { value: "👍", label: "Thumbs up" },
        { value: "❤️", label: "Heart" },
        { value: "🎉", label: "Celebration" },
    ];
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const initial = canvas.getByRole("radio", { name: "❤️ Heart" });
        const other = canvas.getByRole("radio", { name: "👍 Thumbs up" });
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
        <EmojiCharacterRadioGroup>
            <legend>Reaction</legend>
            {#each options as option (option.value)}
                <label>
                    <EmojiCharacterRadioInput
                        name="reaction"
                        value={option.value}
                        checked={option.value === "❤️"}
                    />
                    {option.value}
                    {option.label}
                </label>
            {/each}
        </EmojiCharacterRadioGroup>
        <button type="reset">Reset</button>
    </form>
</Story>
