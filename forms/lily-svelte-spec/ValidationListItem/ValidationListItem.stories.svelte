<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ValidationListItem from "./ValidationListItem.svelte";
    import ValidationList from "../ValidationList/ValidationList.svelte";
    const { Story } = defineMeta({
        title: "Headless/ValidationListItem",
        component: ValidationListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const items = canvas.getAllByRole("listitem");
        await expect(items[0]).toHaveAttribute("data-status", "passed");
        await expect(items[1]).toHaveTextContent("File too large");
        await expect(items[2]).toHaveAttribute("data-status", "pending");
    }}
>
    <ValidationList label="Upload requirements"
        ><ValidationListItem status="passed">File type accepted</ValidationListItem
        ><ValidationListItem status="failed">File too large</ValidationListItem><ValidationListItem
            >Waiting to check file name</ValidationListItem
        ></ValidationList
    >
</Story>
