<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Organization from "./Organization.svelte";
    const { Story } = defineMeta({ title: "Headless/Organization", component: Organization });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const article = canvas.getByRole("article", { name: "River Valley Archives" });
        await expect(article).toContainElement(
            canvas.getByRole("heading", { level: 2, name: "River Valley Archives" }),
        );
        await expect(article).toHaveTextContent("Open to researchers on weekdays.");
    }}
>
    <Organization label="River Valley Archives"
        ><h2>River Valley Archives</h2>
        <p>Open to researchers on weekdays.</p></Organization
    >
</Story>
