<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DigitalObjectIdentifierLink from "./DigitalObjectIdentifierLink.svelte";
    const { Story } = defineMeta({
        title: "Headless/DigitalObjectIdentifierLink",
        component: DigitalObjectIdentifierLink,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        for (const name of ["DOI Handbook", "10.1000/182"]) {
            await expect(canvas.getByRole("link", { name })).toHaveAttribute(
                "href",
                "https://doi.org/10.1000/182",
            );
        }
    }}
>
    <p>
        Read the <DigitalObjectIdentifierLink doi="10.1000/182"
            >DOI Handbook</DigitalObjectIdentifierLink
        >.
    </p>
    <p>Identifier <DigitalObjectIdentifierLink doi="10.1000/182" /></p>
</Story>
