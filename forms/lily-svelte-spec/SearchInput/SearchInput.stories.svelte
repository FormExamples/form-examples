<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SearchInput from "./SearchInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/SearchInput",
        component: SearchInput,
    });
</script>

<script lang="ts">
    let query = $state("tea");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const search = canvas.getByRole("searchbox", { name: "Find products" });
        await expect(search).toHaveAttribute("type", "search");
        search.focus();
        await userEvent.keyboard("{Escape}");
        await expect(search).toHaveValue("");
        await userEvent.type(search, "coffee");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(search).toHaveValue("tea");
        await expect(canvas.getByRole("status")).toHaveTextContent("tea");
    }}
>
    <form>
        <SearchInput
            label="Find products"
            name="q"
            bind:value={query}
        />
        <p role="status">{query}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
