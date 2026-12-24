<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Icon from "./Icon.svelte";
    const { Story } = defineMeta({ title: "Headless/Icon", component: Icon });
</script>

<script lang="ts">
    let showText = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const icon = canvas.getByRole("img", { name: "Completed" });
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(icon).toHaveAttribute("aria-hidden", "true");
        await expect(icon).not.toHaveAttribute("aria-label");
        await expect(canvas.queryByRole("img")).toBeNull();
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(icon).toHaveAccessibleName("Completed");
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={showText}
        /> Show status text</label
    >
    <p>
        <Icon
            label="Completed"
            decorative={showText}>✓</Icon
        >
        {#if showText}Completed{/if}
    </p>
</Story>
