<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Slider from "./Slider.svelte";

    const { Story } = defineMeta({
        title: "Headless/Slider",
        component: Slider,
    });
</script>

<script lang="ts">
    let limit = $state(100);
    let volume = $state(75);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Slider" }}
/>

<Story
    name="Reset volume"
    asChild
    play={async ({ canvas, userEvent }) => {
        const slider = canvas.getByRole("slider", { name: "Volume" });
        await userEvent.click(canvas.getByRole("button", { name: "Limit to 40%" }));
        await expect(slider).toHaveValue("40");
        await expect(slider).toHaveAttribute("max", "40");
        await expect(slider).toHaveAttribute("aria-valuetext", "40%");
        await expect(canvas.getByRole("status")).toHaveTextContent("40%");
        await userEvent.click(canvas.getByRole("button", { name: "Mute" }));
        await expect(slider).toHaveValue("0");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("40%"));
        await expect(slider).toHaveValue("40");
    }}
>
    <form>
        <Slider
            max={limit}
            label="Volume"
            bind:value={volume}
            name="volume"
            aria-valuetext={volume + "%"}
        />
        <p role="status">{volume}%</p>
        <button
            type="button"
            onclick={() => (volume = 0)}>Mute</button
        >
        <button
            type="button"
            onclick={() => (limit = 40)}>Limit to 40%</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>
