<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { createRawSnippet } from "svelte";
    import CheckListItem from "./CheckListItem.svelte";

    const description = createRawSnippet(() => ({
        render: () => "<span>Owned by the heart team</span>",
    }));

    const { Story } = defineMeta({
        title: "Headless/CheckListItem",
        component: CheckListItem,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <span>List item</span>
</Story>

<Story
    name="CheckedWithDescription"
    args={{ checked: true, name: "roadmap", value: "rm-102", description }}
    tags={["autodocs", "!dev"]}
>
    <span>Cardiac care</span>
</Story>
