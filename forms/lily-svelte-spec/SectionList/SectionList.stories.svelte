<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SectionList from "./SectionList.svelte";
    import SectionListItem from "../SectionListItem/SectionListItem.svelte";
    import SectionLink from "../SectionLink/SectionLink.svelte";
    const { Story } = defineMeta({ title: "Headless/SectionList", component: SectionList });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const list = canvas.getByRole("list", { name: "Library services" });
        await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
        await expect(list).toContainElement(canvas.getByRole("link", { name: "Loans" }));
    }}
>
    <SectionList
        aria-label=" "
        label="Library services"
    >
        <SectionListItem><SectionLink href="/accounts">Accounts</SectionLink></SectionListItem>
        <SectionListItem><SectionLink href="/loans">Loans</SectionLink></SectionListItem>
    </SectionList>
</Story>
