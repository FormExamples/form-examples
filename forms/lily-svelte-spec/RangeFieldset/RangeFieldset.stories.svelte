<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RangeFieldset from "./RangeFieldset.svelte";
    const { Story } = defineMeta({
        title: "Headless/RangeFieldset",
        component: RangeFieldset,
    });
</script>

<script lang="ts">
    let limit = $state(100);
    let minimum = $state(20);
    let maximum = $state(80);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <RangeFieldset
        legend="Price"
        minimumLabel="Lowest price"
        maximumLabel="Highest price"
        minimum={20}
        maximum={80}
        minimumName="price-min"
        maximumName="price-max"
    />
</Story>

<Story
    name="Reset range"
    asChild
    play={async ({ canvas, userEvent }) => {
        const lower = canvas.getByRole("slider", { name: "Lowest price" });
        const upper = canvas.getByRole("slider", { name: "Highest price" });
        await userEvent.click(canvas.getByRole("button", { name: "Narrow range" }));
        await expect(lower).toHaveValue("40");
        await expect(upper).toHaveValue("60");
        await userEvent.click(canvas.getByRole("button", { name: "Limit to 50" }));
        await expect(upper).toHaveValue("50");
        await expect(upper).toHaveAttribute("max", "50");
        await expect(lower).toHaveAttribute("max", "50");
        await expect(canvas.getByRole("status")).toHaveTextContent("40 to 50");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("20 to 50"));
        await expect(lower).toHaveValue("20");
        await expect(upper).toHaveValue("50");
    }}
>
    <form>
        <RangeFieldset
            legend="Price"
            minimumLabel="Lowest price"
            maximumLabel="Highest price"
            max={limit}
            bind:minimum
            bind:maximum
            minimumName="price-min"
            maximumName="price-max"
        />
        <span role="status">{minimum} to {maximum}</span>
        <button
            type="button"
            onclick={() => {
                minimum = 40;
                maximum = 60;
            }}>Narrow range</button
        >
        <button
            type="button"
            onclick={() => (limit = 50)}>Limit to 50</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>
<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        for (const slider of canvas.getAllByRole("slider")) await expect(slider).toBeDisabled();
    }}
>
    <RangeFieldset
        legend="Price"
        minimumLabel="Lowest price"
        maximumLabel="Highest price"
        minimum={20}
        maximum={80}
        disabled
    />
</Story>
