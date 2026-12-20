<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import HamburgerMenu from "./HamburgerMenu.svelte";

    import SearchInput from "../SearchInput/SearchInput.svelte";
    const { Story } = defineMeta({
        title: "Headless/HamburgerMenu",
        component: HamburgerMenu,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Site menu" });
        await userEvent.click(trigger);
        const search = canvas.getByRole("searchbox");
        await userEvent.type(search, "news{Escape}");
        await expect(search).toHaveValue("");
        await expect(search).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).toHaveFocus();
    }}
>
    <HamburgerMenu label="Site menu">
        <SearchInput label="Search pages" />
        <a href="#news">News</a>
    </HamburgerMenu>
</Story>
