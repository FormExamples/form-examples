<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import BreadcrumbListItem from "./BreadcrumbListItem.svelte";
    import BreadcrumbList from "../BreadcrumbList/BreadcrumbList.svelte";
    import BreadcrumbNav from "../BreadcrumbNav/BreadcrumbNav.svelte";
    const { Story } = defineMeta({
        title: "Headless/BreadcrumbListItem",
        component: BreadcrumbListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const item = canvas.getByText("Contact us");
        await expect(item).toHaveAttribute("data-current", "");
        await expect(item).toHaveAttribute("aria-current", "page");
        await expect(canvas.getByRole("navigation", { name: "Breadcrumb" })).toContainElement(item);
        await expect(canvas.getByRole("link", { name: "Support" })).toHaveAttribute(
            "href",
            "/support",
        );
    }}
>
    <BreadcrumbNav label="Breadcrumb">
        <BreadcrumbList>
            <BreadcrumbListItem><a href="/">Home</a></BreadcrumbListItem>
            <BreadcrumbListItem><a href="/support">Support</a></BreadcrumbListItem>
            <BreadcrumbListItem
                current
                aria-current="page">Contact us</BreadcrumbListItem
            >
        </BreadcrumbList>
    </BreadcrumbNav>
</Story>
