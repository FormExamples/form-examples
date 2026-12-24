<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupPhoneLandscape from "./MockupPhoneLandscape.svelte";
    const { Story } = defineMeta({
        title: "Headless/MockupPhoneLandscape",
        component: MockupPhoneLandscape,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Map showing the route to the library" }),
        ).toHaveTextContent("Map showing the route to the library");
    }}
>
    <MockupPhoneLandscape label="Map showing the route to the library"
        ><span>Map showing the route to the library</span></MockupPhoneLandscape
    >
</Story>
