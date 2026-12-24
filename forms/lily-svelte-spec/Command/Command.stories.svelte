<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Command from "./Command.svelte";

    const { Story } = defineMeta({
        title: "Headless/Command",
        component: Command,
    });
</script>

<script lang="ts">
    let query = $state("Open");
    let action = $state("");
    const actions = ["Open file", "Open folder", "Save"];
    const matches = $derived(
        actions.filter((item) => item.toLowerCase().includes(query.toLowerCase())),
    );
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("searchbox", { name: "Actions" });
        await userEvent.click(input);
        await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Open folder");
        await expect(input).toHaveFocus();
        await userEvent.clear(input);
        await userEvent.type(input, "Save{ArrowDown}");
        await expect(input).toHaveAttribute(
            "aria-activedescendant",
            canvas.getByRole("option", { name: "Save" }).id,
        );
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(input).toHaveValue("Open"));
        await expect(input).not.toHaveAttribute("aria-activedescendant");
        await expect(canvas.getAllByRole("option")).toHaveLength(2);
    }}
>
    <form>
        <Command
            label="Actions"
            bind:value={query}
        >
            {#each matches as item (item)}
                <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    tabindex="-1"
                    onclick={() => (action = item)}>{item}</button
                >
            {/each}
        </Command>
        <p role="status">{action}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="No matches"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("searchbox");
        await userEvent.click(field);
        await userEvent.keyboard("{ArrowDown}");
        await expect(field).not.toHaveAttribute("aria-activedescendant");
        await expect(canvas.queryByRole("option")).not.toBeInTheDocument();
    }}
>
    <Command
        label="Actions"
        value="zz">{#snippet children()}{/snippet}</Command
    >
    <p role="status">No matching actions</p>
</Story>
