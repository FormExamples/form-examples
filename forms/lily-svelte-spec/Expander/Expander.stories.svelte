<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Expander from "./Expander.svelte";

    const { Story } = defineMeta({
        title: "Headless/Expander",
        component: Expander,
    });
</script>

<script lang="ts">
    let expanded = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Expander" }}
>
    <p>Expandable content</p>
</Story>

<Story
    name="Focus on open"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Edit name" });
        await userEvent.click(trigger);
        const region = canvas.getByRole("region", { name: "Edit name" });
        await expect(trigger).toHaveAttribute("aria-controls", region.id);
        await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveFocus();
        await userEvent.keyboard("{Tab}{Enter}");
        await expect(trigger).toHaveFocus();
        await expect(trigger).not.toHaveAttribute("aria-controls");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }}
>
    <Expander
        label="Edit name"
        focusOnOpen
        bind:expanded
    >
        <input
            type="hidden"
            name="record"
            value="1"
        />
        <fieldset disabled><legend>Account</legend><input aria-label="Account number" /></fieldset>
        <label>Name <input value="Alex" /></label>
        <button
            type="button"
            onclick={() => (expanded = false)}>Done</button
        >
    </Expander>
</Story>
