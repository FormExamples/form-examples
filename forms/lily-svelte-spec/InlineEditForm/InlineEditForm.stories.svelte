<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import InlineEditForm from "./InlineEditForm.svelte";

    const { Story } = defineMeta({
        title: "Headless/InlineEditForm",
        component: InlineEditForm,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Inline Edit Form" }}
>
    <p>Form content</p>
</Story>
