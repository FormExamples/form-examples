<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupWatch from "./MockupWatch.svelte";
    const { Story } = defineMeta({ title: "Headless/MockupWatch", component: MockupWatch });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Timer with five minutes left" }),
        ).toHaveTextContent("Timer with five minutes left");
    }}
>
    <MockupWatch label="Timer with five minutes left"
        ><span>Timer with five minutes left</span></MockupWatch
    >
</Story>
