<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FloatingPanel from "./FloatingPanel.svelte";
    const { Story } = defineMeta({ title: "Headless/FloatingPanel", component: FloatingPanel });
</script>

<script lang="ts">
    const id = $props.id();
    let open = $state(false);
    let trigger: HTMLButtonElement;
    function close() {
        open = false;
        trigger.focus();
    }
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const filters = canvas.getByRole("button", { name: "Filters" });
        await userEvent.click(filters);
        const panel = canvas.getByRole("region", { name: "Filters" });
        await expect(filters).toHaveAttribute("aria-controls", panel.id);
        const available = canvas.getByRole("checkbox");
        await userEvent.click(available);
        await userEvent.click(canvas.getByRole("button", { name: "Done" }));
        await expect(filters).toHaveFocus();
        await expect(filters).toHaveAttribute("aria-expanded", "false");
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("checkbox")).toBe(available);
        await expect(available).toBeChecked();
    }}
>
    <button
        type="button"
        bind:this={trigger}
        aria-controls={id}
        aria-expanded={open}
        onclick={() => (open = !open)}>Filters</button
    >
    <FloatingPanel
        {id}
        bind:open
        label="Filters"
    >
        <label><input type="checkbox" /> Available now</label>
        <button
            type="button"
            onclick={close}>Done</button
        >
    </FloatingPanel>
</Story>
