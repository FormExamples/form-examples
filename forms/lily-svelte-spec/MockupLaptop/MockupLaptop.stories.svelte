<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupLaptop from "./MockupLaptop.svelte";
    const { Story } = defineMeta({ title: "Headless/MockupLaptop", component: MockupLaptop });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Course overview with three lessons" }),
        ).toHaveTextContent("Course overview with three lessons");
    }}
>
    <MockupLaptop label="Course overview with three lessons"
        ><span>Course overview with three lessons</span></MockupLaptop
    >
</Story>
