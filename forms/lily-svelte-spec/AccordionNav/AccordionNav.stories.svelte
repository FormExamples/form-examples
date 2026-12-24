<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AccordionNav from "./AccordionNav.svelte";
    import AccordionList from "../AccordionList/AccordionList.svelte";
    import AccordionListItem from "../AccordionListItem/AccordionListItem.svelte";
    import AccordionLink from "../AccordionLink/AccordionLink.svelte";
    const { Story } = defineMeta({ title: "Headless/AccordionNav", component: AccordionNav });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const nav = canvas.getByRole("navigation", { name: "Services" });
        const header = canvas.getByText("Library");
        await userEvent.click(header);
        const link = canvas.getByRole("link", { name: "Loans" });
        await expect(nav).toContainElement(link);
        await expect(link).toBeVisible();
        await userEvent.click(header);
        await expect(link).not.toBeVisible();
    }}
>
    <AccordionNav label="Services">
        <AccordionList
            ><AccordionListItem>
                <summary>Library</summary>
                <AccordionLink href="/library/loans">Loans</AccordionLink>
            </AccordionListItem></AccordionList
        >
    </AccordionNav>
</Story>
