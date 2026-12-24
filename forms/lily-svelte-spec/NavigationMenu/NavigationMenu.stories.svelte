<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NavigationMenu from "./NavigationMenu.svelte";

    const { Story } = defineMeta({
        title: "Headless/NavigationMenu",
        component: NavigationMenu,
    });
</script>

<script lang="ts">
    let detailed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    args={{ label: "Main" }}
>
    <ul>
        <li><a href="/books">Books</a></li>
        <li><a href="/films">Films</a></li>
    </ul>
</Story>

<Story
    name="Overflow labels"
    asChild
    play={async ({ canvas, userEvent }) => {
        const menu = canvas.getByRole("navigation", { name: "Library" });
        const button = menu.querySelector(".navigation-menu-more-button");
        const list = menu.querySelector(".navigation-menu-more-list");
        if (!list) throw new Error("Missing overflow list");
        await expect(button).toHaveAttribute("aria-controls", list.id);
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(button).toHaveTextContent("More collections");
        await expect(menu.querySelectorAll("a")).toHaveLength(4);
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={detailed}
        /> Use a longer label</label
    >
    <NavigationMenu
        label="Library"
        overflow
        moreLabel={detailed ? "More collections" : "More"}
    >
        <li><a href="/books">Books</a></li>
        <li><a href="/music">Music</a></li>
        <li><a href="/films">Films</a></li>
        <li><a href="/periodicals">Periodicals</a></li>
    </NavigationMenu>
</Story>
