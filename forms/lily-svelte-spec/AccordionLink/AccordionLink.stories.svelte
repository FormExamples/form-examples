<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AccordionLink from "./AccordionLink.svelte";
    import AccordionNav from "../AccordionNav/AccordionNav.svelte";
    import AccordionList from "../AccordionList/AccordionList.svelte";
    import AccordionListItem from "../AccordionListItem/AccordionListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/AccordionLink", component: AccordionLink });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const summary = canvas.getByText("Borrowing");
        const link = canvas.getByRole("link", { name: "Manage loans" });
        await expect(link).toHaveAttribute("href", "/loans");
        await userEvent.click(summary);
        await expect(link).not.toBeVisible();
        await userEvent.click(summary);
        await expect(link).toBeVisible();
    }}
>
    <AccordionNav label="Library services">
        <AccordionList>
            <AccordionListItem open>
                <summary>Borrowing</summary>
                <AccordionLink href="/loans">Manage loans</AccordionLink>
            </AccordionListItem>
        </AccordionList>
    </AccordionNav>
</Story>
