<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "./NestNav.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/NestNav", component: NestNav });
</script>

<script lang="ts">
    let path = $state<string[]>([]);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const books = canvas.getByRole("button", { name: "Books" });

        books.focus();
        await userEvent.keyboard("{Enter}");
        const back = canvas.getByRole("button", { name: "All departments" });
        await expect(back).toHaveFocus();
        await expect(books).toHaveAttribute(
            "aria-controls",
            canvas.getByRole("list", { name: "Books" }).id,
        );
        back.focus();
        await userEvent.keyboard(" ");
        await expect(books).toHaveFocus();
        await expect(canvas.getByRole("status")).toHaveTextContent("Home");
    }}
>
    <NestNav
        label="Departments"
        bind:path
    >
        <NestList>
            <NestListItem><a href="/gifts">Gifts</a></NestListItem>
            <NestListItem value="books">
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
