<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "../NestNav/NestNav.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "./NestListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/NestListItem", component: NestListItem });
</script>

<script lang="ts">
    let path = $state<string[]>(["books"]);
    let renamed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const back = canvas.getByRole("button", { name: "All departments" });
        await userEvent.click(canvas.getByRole("checkbox"));
        const books = canvas.getByRole("button", { name: "Books" });
        await expect(books).toHaveAttribute("aria-expanded", "false");
        await expect(back).not.toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(back).toBeVisible();
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={renamed}
        /> Change the row key</label
    >
    <NestNav
        label="Departments"
        bind:path
    >
        <NestList>
            <NestListItem><a href="/gifts">Gifts</a></NestListItem>
            <NestListItem value={renamed ? "reading" : "books"}>
                <NestButton>Books</NestButton>
                <NestList label="Books">
                    <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
                    <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
                </NestList>
            </NestListItem>
        </NestList>
    </NestNav>
    <output>{path.join(" / ") || "Home"}</output>
</Story>
