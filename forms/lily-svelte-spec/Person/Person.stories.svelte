<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Person from "./Person.svelte";
    const { Story } = defineMeta({ title: "Headless/Person", component: Person });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const article = canvas.getByRole("article", { name: "Jo Reed" });
        await expect(article).toContainElement(
            canvas.getByRole("heading", { level: 2, name: "Jo Reed" }),
        );
        await expect(article).toHaveTextContent("Coordinates the volunteer programme.");
    }}
>
    <Person label="Jo Reed"
        ><h2>Jo Reed</h2>
        <p>Coordinates the volunteer programme.</p></Person
    >
</Story>
