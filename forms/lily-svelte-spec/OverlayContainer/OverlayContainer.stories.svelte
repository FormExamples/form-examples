<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import OverlayContainer from "./OverlayContainer.svelte";
    const { Story } = defineMeta({
        title: "Headless/OverlayContainer",
        component: OverlayContainer,
    });
</script>

<script lang="ts">
    let open = $state(true);
    let saved = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Save draft" }));
        await expect(canvas.getByText("Draft saved")).toBeVisible();
        await userEvent.click(canvas.getByTestId("backdrop"));
        await expect(canvas.queryByRole("dialog")).toBeNull();
        await userEvent.click(canvas.getByRole("button", { name: "Reopen draft" }));
        await expect(canvas.getByText("Draft saved")).toBeVisible();
        await userEvent.click(canvas.getByRole("button", { name: "Close" }));
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <OverlayContainer
        {open}
        data-testid="backdrop"
        onclick={(event) => {
            if (!event.defaultPrevented && event.target === event.currentTarget) open = false;
        }}
    >
        <div
            role="dialog"
            aria-label="Draft"
        >
            <button
                type="button"
                onclick={() => (saved = true)}>Save draft</button
            >
            {#if saved}<p>Draft saved</p>{/if}
            <button
                type="button"
                onclick={() => (open = false)}>Close</button
            >
        </div>
    </OverlayContainer>
    {#if !open}<button
            type="button"
            onclick={() => (open = true)}>Reopen draft</button
        >{/if}
</Story>
