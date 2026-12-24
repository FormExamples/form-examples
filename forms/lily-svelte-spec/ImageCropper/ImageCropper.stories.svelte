<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ImageCropper from "./ImageCropper.svelte";
    const { Story } = defineMeta({ title: "Headless/ImageCropper", component: ImageCropper });
</script>

<script lang="ts">
    const start = { x: 10, y: 15, width: 70, height: 60 };
    let crop = $state({ ...start });
    const instructions = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const crop = canvas.getByRole("application", { name: "Crop diagram" });
        crop.focus();
        await userEvent.keyboard("{ArrowRight}{Alt>}{ArrowLeft}{/Alt}");
        await expect(crop).toHaveAttribute("data-crop-x", "11");
        await expect(crop).toHaveAttribute("data-crop-width", "69");
        await userEvent.click(canvas.getByRole("button", { name: "Reset crop" }));
        await expect(crop).toHaveAttribute("data-crop-x", "10");
        await expect(crop).toHaveAttribute("data-crop-width", "70");
        crop.focus();
        await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Left 20%");
    }}
>
    <p id={instructions}>
        Use the arrow keys to move. Hold Alt to resize or Shift for larger steps.
    </p>
    <ImageCropper
        label="Crop diagram"
        {crop}
        onCropChange={(next) => (crop = next)}
        aria-describedby={instructions}
    >
        <svg
            width="240"
            height="240"
            viewBox="0 0 100 100"
            role="img"
            aria-label="Circular mark on the preview"
        >
            <circle
                cx="45"
                cy="45"
                r="20"
                fill="currentColor"
            />
            <rect
                x={crop.x}
                y={crop.y}
                width={crop.width}
                height={crop.height}
                stroke="currentColor"
                fill="none"
            />
        </svg>
    </ImageCropper>
    <output>Left {crop.x}%, top {crop.y}%, width {crop.width}%, height {crop.height}%</output>
    <button
        type="button"
        onclick={() => (crop = { ...start })}>Reset crop</button
    >
</Story>
