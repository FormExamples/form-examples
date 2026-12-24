<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PaginationNav from "./PaginationNav.svelte";
    import PaginationList from "../PaginationList/PaginationList.svelte";
    import PaginationListItem from "../PaginationListItem/PaginationListItem.svelte";
    import PaginationLink from "../PaginationLink/PaginationLink.svelte";
    const { Story } = defineMeta({ title: "Headless/PaginationNav", component: PaginationNav });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const nav = canvas.getByRole("navigation", { name: "Search results" });
        await expect(nav).toContainElement(canvas.getByRole("list", { name: "Pages" }));
        await expect(canvas.getByRole("link", { name: "Previous" })).toHaveAttribute("rel", "prev");
        await expect(canvas.getByRole("link", { name: "Next" })).toHaveAttribute("rel", "next");
    }}
>
    <PaginationNav label="Search results">
        <PaginationList label="Pages">
            <PaginationListItem
                ><PaginationLink
                    href="?page=1"
                    rel="prev">Previous</PaginationLink
                ></PaginationListItem
            >
            <PaginationListItem
                ><PaginationLink
                    href="?page=2"
                    aria-current="page"
                    label="Page 2">2</PaginationLink
                ></PaginationListItem
            >
            <PaginationListItem
                ><PaginationLink
                    href="?page=3"
                    rel="next">Next</PaginationLink
                ></PaginationListItem
            >
        </PaginationList></PaginationNav
    >
</Story>
