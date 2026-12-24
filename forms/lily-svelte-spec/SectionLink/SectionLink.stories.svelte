<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SectionLink from "./SectionLink.svelte";
    const { Story } = defineMeta({ title: "Headless/SectionLink", component: SectionLink });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const link = canvas.getByRole("link", { name: "Fees for library services" });
        await expect(link).toHaveTextContent("Fees");
        await expect(link).toHaveAttribute("href", "#" + canvas.getByRole("heading").id);
    }}
>
    <SectionLink
        aria-label=" "
        href="#fees"
        label="Fees for library services">Fees</SectionLink
    >
    <h2 id="fees">Fees for library services</h2>
</Story>
