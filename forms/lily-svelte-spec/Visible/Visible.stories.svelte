<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Visible from "./Visible.svelte";
    const { Story } = defineMeta({ title: "Headless/Visible", component: Visible });
</script>

<script lang="ts">
    let once = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const preview = canvas.getByTestId("preview");
        const once = canvas.getByRole("checkbox");
        await userEvent.click(once);
        await expect(once).toBeChecked();
        await expect(preview).toHaveTextContent(
            preview.dataset.visible === "true" ? "Preview in view" : "Waiting for the preview",
        );
        await userEvent.click(once);
        await expect(once).not.toBeChecked();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={once}
        /> Remember the first view</label
    >
    <Visible
        {once}
        threshold={0.5}
        data-testid="preview"
    >
        {#snippet children(visible)}<p>
                {visible ? "Preview in view" : "Waiting for the preview"}
            </p>{/snippet}
    </Visible>
</Story>
