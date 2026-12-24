<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SectionNav from "./SectionNav.svelte";
    import SectionList from "../SectionList/SectionList.svelte";
    import SectionListItem from "../SectionListItem/SectionListItem.svelte";
    import SectionLink from "../SectionLink/SectionLink.svelte";
    const { Story } = defineMeta({ title: "Headless/SectionNav", component: SectionNav });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const nav = canvas.getByRole("navigation", { name: "Your account" });
        await expect(nav).toContainElement(canvas.getByRole("list"));
        await expect(canvas.getByRole("link", { name: "Holds" })).toHaveAttribute(
            "href",
            "/account/holds",
        );
    }}
>
    <SectionNav
        aria-label=" "
        label="Your account"
    >
        <SectionList>
            <SectionListItem><SectionLink href="/account/loans">Loans</SectionLink></SectionListItem
            >
            <SectionListItem><SectionLink href="/account/holds">Holds</SectionLink></SectionListItem
            >
        </SectionList>
    </SectionNav>
</Story>
