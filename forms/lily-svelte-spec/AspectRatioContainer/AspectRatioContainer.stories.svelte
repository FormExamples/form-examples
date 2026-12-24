<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AspectRatioContainer from "./AspectRatioContainer.svelte";
    const { Story } = defineMeta({
        title: "Headless/AspectRatioContainer",
        component: AspectRatioContainer,
    });
</script>

<script lang="ts">
    let ratio = $state(2);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const frame = canvas.getByText("Preview").parentElement;
        await expect(frame).toHaveAttribute("data-aspect-ratio", "2");
        await userEvent.click(canvas.getByRole("button", { name: "Square" }));
        await expect(frame).toHaveAttribute("data-aspect-ratio", "1");
        await expect(frame).toHaveAttribute("data-aspect-ratio-container", "1");
    }}
>
    <button
        type="button"
        onclick={() => (ratio = 1)}>Square</button
    >
    <AspectRatioContainer {ratio}>
        <p>Preview</p>
    </AspectRatioContainer>
</Story>
