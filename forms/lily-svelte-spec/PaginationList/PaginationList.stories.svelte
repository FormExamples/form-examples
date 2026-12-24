<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PaginationList from "./PaginationList.svelte";
    import PaginationListItem from "../PaginationListItem/PaginationListItem.svelte";
    import PaginationNav from "../PaginationNav/PaginationNav.svelte";
    import PaginationLink from "../PaginationLink/PaginationLink.svelte";
    const { Story } = defineMeta({ title: "Headless/PaginationList", component: PaginationList });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const nav = canvas.getByRole("navigation", { name: "Search results" });
        await expect(canvas.getAllByRole("navigation")).toHaveLength(1);
        const list = canvas.getByRole("list", { name: "Pages" });
        await expect(nav).toContainElement(list);
        await expect(list.tagName).toBe("OL");
        await expect(canvas.getByRole("link", { name: "Page 2" })).toHaveAttribute(
            "aria-current",
            "page",
        );
    }}
>
    <PaginationNav label="Search results">
        <PaginationList label="Pages">
            <PaginationListItem
                ><PaginationLink
                    href="?page=1"
                    label="Page 1">1</PaginationLink
                ></PaginationListItem
            >
            <PaginationListItem
                ><PaginationLink
                    href="?page=2"
                    label="Page 2"
                    aria-current="page">2</PaginationLink
                ></PaginationListItem
            >
        </PaginationList>
    </PaginationNav>
</Story>
