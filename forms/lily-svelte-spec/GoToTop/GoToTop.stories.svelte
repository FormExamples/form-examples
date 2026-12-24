<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import GoToTop from "./GoToTop.svelte";
    const { Story } = defineMeta({ title: "Headless/GoToTop", component: GoToTop });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const link = canvas.getByRole("link", { name: "Back to top" });
        const target = canvas.getByRole("heading");
        await expect(link).toHaveAttribute("href", "#" + target.id);
    }}
>
    <h2
        id="top"
        tabindex="-1"
    >
        Library guide
    </h2>
    <p>End of the guide</p>
    <GoToTop label="Back to top">Back to top</GoToTop>
</Story>
