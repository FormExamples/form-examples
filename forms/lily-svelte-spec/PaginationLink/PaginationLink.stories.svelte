<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PaginationLink from "./PaginationLink.svelte";
    const { Story } = defineMeta({ title: "Headless/PaginationLink", component: PaginationLink });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const current = canvas.getByRole("link", { name: "Page 2" });
        await expect(current).toHaveAttribute("aria-current", "page");
        await expect(current).toHaveAttribute("href", "?page=2");
        await expect(canvas.getByRole("link", { name: "Page 1" })).not.toHaveAttribute(
            "aria-current",
        );
    }}
>
    <nav aria-label="Search results pages">
        <PaginationLink
            href="?page=1"
            label="Page 1">1</PaginationLink
        >
        <PaginationLink
            href="?page=2"
            label="Page 2"
            aria-current="page">2</PaginationLink
        >
    </nav>
</Story>
