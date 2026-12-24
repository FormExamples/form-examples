<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupShell from "./MockupShell.svelte";
    const { Story } = defineMeta({ title: "Headless/MockupShell", component: MockupShell });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Build completed successfully" }),
        ).toHaveTextContent("Build completed successfully");
    }}
>
    <MockupShell label="Build completed successfully"
        ><span>Build completed successfully</span></MockupShell
    >
</Story>
