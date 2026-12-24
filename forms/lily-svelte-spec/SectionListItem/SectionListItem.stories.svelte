<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SectionListItem from "./SectionListItem.svelte";
    import SectionList from "../SectionList/SectionList.svelte";
    import SectionLink from "../SectionLink/SectionLink.svelte";
    const { Story } = defineMeta({ title: "Headless/SectionListItem", component: SectionListItem });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const [current, other] = canvas.getAllByRole("listitem");
        await expect(current).toHaveAttribute("data-current", "");
        await expect(other).not.toHaveAttribute("data-current");
        await expect(canvas.getByRole("link", { name: "Loans" })).toHaveAttribute(
            "aria-current",
            "page",
        );
    }}
>
    <SectionList>
        <SectionListItem current
            ><SectionLink
                href="/loans"
                aria-current="page">Loans</SectionLink
            ></SectionListItem
        >
        <SectionListItem><SectionLink href="/returns">Returns</SectionLink></SectionListItem>
    </SectionList>
</Story>
