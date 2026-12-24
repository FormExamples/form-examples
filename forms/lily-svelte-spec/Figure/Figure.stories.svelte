<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Figure from "./Figure.svelte";
    import Caption from "../Caption/Caption.svelte";
    const { Story } = defineMeta({ title: "Headless/Figure", component: Figure });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const figure = canvas.getByRole("img", { name: "Orders rose from 12 to 18" });
        await expect(figure).toHaveAccessibleDescription("January and February totals");
    }}
>
    <Figure
        label="Orders rose from 12 to 18"
        aria-describedby="orders-caption"
    >
        <svg
            viewBox="0 0 100 50"
            aria-hidden="true"
        >
            <rect
                x="10"
                y="20"
                width="30"
                height="30"
            />
            <rect
                x="60"
                y="5"
                width="30"
                height="45"
            />
        </svg>
        <Caption id="orders-caption">January and February totals</Caption>
    </Figure>
</Story>
