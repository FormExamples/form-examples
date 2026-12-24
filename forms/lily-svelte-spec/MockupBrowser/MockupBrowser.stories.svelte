<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupBrowser from "./MockupBrowser.svelte";
    const { Story } = defineMeta({ title: "Headless/MockupBrowser", component: MockupBrowser });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Search results for libraries" }),
        ).toHaveTextContent("Search results for libraries");
    }}
>
    <MockupBrowser label="Search results for libraries"
        ><span>Search results for libraries</span></MockupBrowser
    >
</Story>
