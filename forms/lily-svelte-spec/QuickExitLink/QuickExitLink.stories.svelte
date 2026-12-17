<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import QuickExitLink from "./QuickExitLink.svelte";
    const { Story } = defineMeta({
        title: "Headless/QuickExitLink",
        component: QuickExitLink,
    });
</script>

<!-- The shortcut is off here, so pressing Shift in Storybook does not leave it. -->
<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <QuickExitLink
        href="https://www.example.org/"
        shortcut={false}>Exit this page</QuickExitLink
    >
</Story>
