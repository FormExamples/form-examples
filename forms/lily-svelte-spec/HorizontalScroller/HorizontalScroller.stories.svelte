<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import HorizontalScroller from "./HorizontalScroller.svelte";

    const { Story } = defineMeta({
        title: "Headless/HorizontalScroller",
        component: HorizontalScroller,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox");
        await userEvent.type(input, "ab{ArrowLeft}c");
        await expect(input).toHaveValue("acb");
        await userEvent.keyboard("{Home}d{End}e");
        await expect(input).toHaveValue("dacbe");
    }}
>
    <HorizontalScroller
        label="Weekly notes"
        style="display: flex; overflow-x: auto; max-width: 24rem;"
    >
        <label>Monday<input type="text" /></label>
        <p>Tuesday</p>
        <p>Wednesday</p>
        <p>Thursday</p>
        <p>Friday</p>
        <p>Saturday</p>
        <p>Sunday</p>
    </HorizontalScroller>
</Story>
