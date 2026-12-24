<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupTabletPortrait from "./MockupTabletPortrait.svelte";
    const { Story } = defineMeta({
        title: "Headless/MockupTabletPortrait",
        component: MockupTabletPortrait,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Contents of the travel guide" }),
        ).toHaveTextContent("Contents of the travel guide");
    }}
>
    <MockupTabletPortrait label="Contents of the travel guide"
        ><span>Contents of the travel guide</span></MockupTabletPortrait
    >
</Story>
