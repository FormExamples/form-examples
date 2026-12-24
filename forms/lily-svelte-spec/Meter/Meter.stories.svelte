<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Meter from "./Meter.svelte";
    const { Story } = defineMeta({ title: "Headless/Meter", component: Meter });
</script>

<script lang="ts">
    let used = $state(6);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const meter = canvas.getByRole("meter", { name: "Storage used" });
        await expect(meter).toHaveProperty("high", 8);
        await expect(meter).toHaveProperty("optimum", 1);
        await userEvent.click(canvas.getByRole("button"));
        await expect(meter).toHaveProperty("value", 0);
        await expect(meter).toHaveTextContent("0");
        await expect(meter).toHaveAttribute("aria-valuetext", "0 GB of 10 GB");
    }}
>
    <Meter
        label="Storage used"
        value={used}
        min={0}
        max={10}
        low={3}
        high={8}
        optimum={1}
        aria-valuetext={`${used} GB of 10 GB`}
    />
    <button
        type="button"
        onclick={() => (used = 0)}>Clear storage</button
    >
</Story>
