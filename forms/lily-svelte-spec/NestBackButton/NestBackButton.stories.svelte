<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "../NestNav/NestNav.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "./NestBackButton.svelte";
    import NestList from "../NestList/NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/NestBackButton", component: NestBackButton });
</script>

<script lang="ts">
    let path = $state<string[]>(["books"]);
    let locked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const back = canvas.getByRole("button", { name: "All departments" });
        await userEvent.click(back);
        await expect(back).toBeVisible();
        await userEvent.click(canvas.getByRole("checkbox"));

        back.focus();
        await userEvent.keyboard(" ");
        const books = canvas.getByRole("button", { name: "Books" });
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
                <NestButton>Books</NestButton>
                <NestList label="Books">
                    <NestListItem
                        ><NestBackButton
                            onclick={(event) => {
                                if (locked) event.preventDefault();
                            }}>All departments</NestBackButton
                        ></NestListItem
                    >
                    <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
                </NestList>
            </NestListItem>
        </NestList>
    </NestNav>
    <output>{path.join(" / ") || "Home"}</output>
</Story>
