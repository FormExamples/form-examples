<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Place from "./Place.svelte";
    const { Story } = defineMeta({ title: "Headless/Place", component: Place });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const article = canvas.getByRole("article", { name: "Riverside Library" });
        await expect(article).toContainElement(
            canvas.getByRole("heading", { level: 2, name: "Riverside Library" }),
        );
        await expect(article).toHaveTextContent("Step-free entrance on Station Road.");
    }}
>
    <Place label="Riverside Library"
        ><h2>Riverside Library</h2>
        <p>Step-free entrance on Station Road.</p></Place
    >
</Story>
