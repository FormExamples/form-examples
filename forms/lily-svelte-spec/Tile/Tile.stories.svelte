<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Tile from "./Tile.svelte";
    const { Story } = defineMeta({ title: "Headless/Tile", component: Tile });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Orders" });
        const link = canvas.getByRole("link", { name: "View orders" });
        await expect(group).toContainElement(link);
        await expect(link).toHaveAttribute("href", "/orders");
    }}
>
    <Tile label="Orders"
        ><p>Two orders are ready for collection.</p>
        <a href="/orders">View orders</a></Tile
    >
</Story>
