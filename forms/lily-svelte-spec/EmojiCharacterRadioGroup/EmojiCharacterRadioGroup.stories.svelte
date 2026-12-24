<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import EmojiCharacterRadioGroup from "./EmojiCharacterRadioGroup.svelte";
    import EmojiCharacterRadioInput from "../EmojiCharacterRadioInput/EmojiCharacterRadioInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/EmojiCharacterRadioGroup",
        component: EmojiCharacterRadioGroup,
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
        const group = canvas.getByRole("radiogroup", { name: "Reaction" });
        await expect(group).toBeInTheDocument();
        const first = canvas.getByRole("radio", { name: "Thumbs up" });
        const second = canvas.getByRole("radio", { name: "Heart" });
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await expect(second).toBeChecked();
        await expect(first).not.toBeChecked();
    }}
>
    <EmojiCharacterRadioGroup>
        <legend>Reaction</legend>
        {#each options as option (option.value)}
            <label>
                <EmojiCharacterRadioInput
                    name="reaction"
                    value={option.value}
                    checked={option.value === options[0].value}
                />
                <span aria-hidden="true">{option.value}</span>
                {option.label}
            </label>
        {/each}
    </EmojiCharacterRadioGroup>
</Story>
