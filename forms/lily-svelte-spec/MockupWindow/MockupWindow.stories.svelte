<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MockupWindow from "./MockupWindow.svelte";
    const { Story } = defineMeta({ title: "Headless/MockupWindow", component: MockupWindow });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(
            canvas.getByRole("img", { name: "Document saved successfully" }),
        ).toHaveTextContent("Document saved successfully");
    }}
>
    <MockupWindow label="Document saved successfully"
        ><span>Document saved successfully</span></MockupWindow
    >
</Story>
