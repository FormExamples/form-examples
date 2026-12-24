<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import StatusTag from "./StatusTag.svelte";
    const { Story } = defineMeta({ title: "Headless/StatusTag", component: StatusTag });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByText("Dispatched")).toHaveAttribute("data-type", "success");
        await expect(canvas.getByText("Order status")).toHaveClass("screen-reader-span");
        await expect(canvas.queryByRole("status")).toBeNull();
    }}
>
    <StatusTag
        type="success"
        label="Order status">Dispatched</StatusTag
    >
</Story>
