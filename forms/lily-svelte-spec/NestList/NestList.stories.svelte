<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NestNav from "../NestNav/NestNav.svelte";
    import NestButton from "../NestButton/NestButton.svelte";
    import NestBackButton from "../NestBackButton/NestBackButton.svelte";
    import NestList from "./NestList.svelte";
    import NestListItem from "../NestListItem/NestListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/NestList", component: NestList });
</script>

<script lang="ts">
    let path = $state<string[]>([]);
    const id = $props.id();
    let revised = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const books = canvas.getByRole("button", { name: "Books" });
        const first = books.getAttribute("aria-controls");
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(books.getAttribute("aria-controls")).not.toBe(first);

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
            bind:checked={revised}
        /> Use the updated list ID</label
    >
    <NestNav
        label="Departments"
        bind:path
    >
        <NestList>
            <NestListItem><a href="/gifts">Gifts</a></NestListItem>
            <NestListItem value="books">
                <NestButton>Books</NestButton>
                <NestList
                    label="Books"
                    id={revised ? `${id}-updated` : `${id}-books`}
                >
                    <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
                    <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
                </NestList>
            </NestListItem>
        </NestList>
    </NestNav>
    <output>{path.join(" / ") || "Home"}</output>
</Story>
