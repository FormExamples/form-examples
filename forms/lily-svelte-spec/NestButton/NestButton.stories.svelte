<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "../NestNav/NestNav.svelte";
    import NestButton from "./NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/NestButton", component: NestButton });
</script>

<script lang="ts">
    let path = $state<string[]>([]);
    let locked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const books = canvas.getByRole("button", { name: "Books" });
        await userEvent.click(canvas.getByRole("button", { name: "Music" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("Home");
        await userEvent.click(books);
        await expect(books).toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));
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
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        /> Keep this level open</label
    >
    <NestNav
        label="Departments"
        bind:path
    >
        <NestList>
            <NestListItem><a href="/gifts">Gifts</a></NestListItem>
            <NestListItem value="books">
                <NestButton
                    onclick={(event) => {
                        if (locked) event.preventDefault();
                    }}>Books</NestButton
                >
                <NestList label="Books">
                    <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
                    <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
                </NestList>
            </NestListItem>
            <NestListItem
                ><NestButton aria-disabled="true">Music</NestButton><NestList label="Music"
                    ><NestListItem><NestBackButton>All departments</NestBackButton></NestListItem
                    ></NestList
                ></NestListItem
            >
        </NestList>
    </NestNav>
    <output>{path.join(" / ") || "Home"}</output>
</Story>
