<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Caption from "./Caption.svelte";
    const { Story } = defineMeta({ title: "Headless/Caption", component: Caption });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const figure = canvas.getByRole("figure");
        await expect(figure.lastElementChild).toBe(canvas.getByText("Publication workflow"));
        await expect(figure.lastElementChild?.tagName).toBe("FIGCAPTION");
    }}
>
    <figure>
        <pre>Start → Review → Publish</pre>
        <Caption>Publication workflow</Caption>
    </figure>
</Story>
