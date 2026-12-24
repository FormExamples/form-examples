<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AccordionList from "./AccordionList.svelte";
    import AccordionListItem from "../AccordionListItem/AccordionListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/AccordionList", component: AccordionList });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const list = canvas.getByRole("list", { name: "Delivery" });
        await expect(list).toContainElement(canvas.getByText("Collection"));
        await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
        await userEvent.click(canvas.getByText("Post"));
        await expect(canvas.getByText("Post").closest("details")).toHaveAttribute("open");
        await expect(canvas.getByText("Collection").closest("details")).toHaveAttribute("open");
    }}
>
    <AccordionList label="Delivery">
        <AccordionListItem open>
            <summary>Collection</summary>
            <p>Bring your receipt.</p>
        </AccordionListItem>
        <AccordionListItem>
            <summary>Post</summary>
            <p>Choose an address at checkout.</p>
        </AccordionListItem>
    </AccordionList>
</Story>
