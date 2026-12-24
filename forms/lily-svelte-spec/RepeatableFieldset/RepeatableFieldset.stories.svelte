<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import RepeatableFieldset from "./RepeatableFieldset.svelte";
    const { Story } = defineMeta({
        title: "Headless/RepeatableFieldset",
        component: RepeatableFieldset,
    });
</script>

<script lang="ts">
    let medicines = $state([{ name: "Aspirin" }]);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const add = canvas.getByRole("button", { name: "Add another medicine" });
        await userEvent.click(add);
        const next = canvas.getAllByRole("textbox")[1];
        await expect(next).toHaveFocus();
        await expect(add).toBeDisabled();
        await userEvent.type(next, "Example");
        await userEvent.click(canvas.getByRole("button", { name: "Remove medicine 1" }));
        await expect(canvas.getByRole("textbox")).toHaveValue("Example");
        await expect(add).toHaveFocus();
        await expect(canvas.getByRole("status")).toHaveTextContent("Medicine 1 removed");
    }}
>
    <RepeatableFieldset
        legend="Medicines"
        bind:items={medicines}
        min={1}
        max={2}
        newItem={() => ({ name: "" })}
        itemLegend={(n) => `Medicine ${n}`}
        addLabel="Add another medicine"
        removeLabel={(n) => `Remove medicine ${n}`}
        addedLabel={(n) => `Medicine ${n} added`}
        removedLabel={(n) => `Medicine ${n} removed`}
    >
        {#snippet item(medicine, index)}
            <input
                type="hidden"
                name="row"
                value={index}
            />
            <label for={`story-medicine-${index}`}>Name</label>
            <input
                id={`story-medicine-${index}`}
                bind:value={medicine.name}
            />
        {/snippet}
    </RepeatableFieldset>
</Story>
