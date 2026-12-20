<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import ContentsNav from "./ContentsNav.svelte";

    const { Story } = defineMeta({
        title: "Headless/ContentsNav",
        component: ContentsNav,
    });
</script>

<script lang="ts">
    let tracking = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const section = canvas.getByRole("link", { name: "Overview" });
        await waitFor(() => expect(section).toHaveAttribute("aria-current", "location"));
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(section).not.toHaveAttribute("aria-current");
        await expect(section).not.toHaveAttribute("data-active");
        await userEvent.click(canvas.getByRole("checkbox"));
        await waitFor(() => expect(section).toHaveAttribute("aria-current", "location"));
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={tracking}
        /> Track current section</label
    >
    <ContentsNav
        label="On this page"
        spy={tracking}
        current="location"
    >
        <ol><li><a href="#contents-overview">Overview</a></li></ol>
    </ContentsNav>
    <h2 id="contents-overview">Overview</h2>
    <p>Use the table of contents to jump to a section.</p>
</Story>
