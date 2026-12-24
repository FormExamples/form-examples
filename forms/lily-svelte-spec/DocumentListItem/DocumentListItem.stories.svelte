<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DocumentList from "../DocumentList/DocumentList.svelte";
    import DocumentListItem from "./DocumentListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/DocumentListItem",
        component: DocumentListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const list = canvas.getByRole("list", { name: "Meeting documents" });
        await expect(list.tagName).toBe("UL");
        const link = canvas.getByRole("link", { name: "Agenda (PDF)" });
        await expect(canvas.getAllByRole("listitem")[0]).toContainElement(link);
        await expect(link).toHaveAttribute("href", "/agenda.pdf");
    }}
>
    <DocumentList label="Meeting documents"
        ><DocumentListItem><a href="/agenda.pdf">Agenda (PDF)</a></DocumentListItem
        ><DocumentListItem><a href="/minutes.pdf">Minutes (PDF)</a></DocumentListItem></DocumentList
    >
</Story>
