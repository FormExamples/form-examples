<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupTabletLandscape from "./MockupTabletLandscape.svelte";
    const { Story } = defineMeta({
        title: "Headless/MockupTabletLandscape",
        component: MockupTabletLandscape,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Monthly calendar for June" }),
        ).toHaveTextContent("Monthly calendar for June");
    }}
>
    <MockupTabletLandscape label="Monthly calendar for June"
        ><span>Monthly calendar for June</span></MockupTabletLandscape
    >
</Story>
