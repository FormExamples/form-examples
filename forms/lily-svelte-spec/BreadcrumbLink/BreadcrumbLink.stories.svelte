<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import BreadcrumbLink from "./BreadcrumbLink.svelte";
    import BreadcrumbNav from "../BreadcrumbNav/BreadcrumbNav.svelte";
    import BreadcrumbList from "../BreadcrumbList/BreadcrumbList.svelte";
    import BreadcrumbListItem from "../BreadcrumbListItem/BreadcrumbListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/BreadcrumbLink", component: BreadcrumbLink });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("link", { name: "Library" })).toHaveAttribute(
            "href",
            "/library",
        );
        await expect(canvas.getByText("Loans")).toHaveAttribute("aria-current", "page");
        await expect(canvas.getAllByRole("link")).toHaveLength(1);
    }}
>
    <BreadcrumbNav label="Breadcrumb">
        <BreadcrumbList>
            <BreadcrumbListItem
                ><BreadcrumbLink href="/library">Library</BreadcrumbLink></BreadcrumbListItem
            >
            <BreadcrumbListItem current><span aria-current="page">Loans</span></BreadcrumbListItem>
        </BreadcrumbList>
    </BreadcrumbNav>
</Story>
