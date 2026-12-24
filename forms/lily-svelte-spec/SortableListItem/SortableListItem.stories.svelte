<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import SortableList from "../SortableList/SortableList.svelte";
    import SortableListItem from "./SortableListItem.svelte";
    const { Story } = defineMeta({
        title: "Headless/SortableListItem",
        component: SortableListItem,
    });
</script>

<script lang="ts">
    let items = $state(["Milk", "Eggs", "Bread"]);
    function move(from: number, to: number) {
        const [item] = items.splice(from, 1);
        items.splice(to, 0, item);
    }
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const down = canvas.getByRole("button", { name: "Move Milk down" });
        down.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getAllByRole("listitem")[1]).toContainElement(down);
        await expect(down).toHaveFocus();
        await userEvent.keyboard(" ");
        await expect(canvas.getAllByRole("listitem")[2]).toContainElement(down);
        await expect(down).toHaveAttribute("aria-disabled", "true");
        await expect(down).toHaveFocus();
    }}
>
    <SortableList label="Shopping list">
        {#each items as item, index (item)}
            <SortableListItem
                moveUpLabel={`Move ${item} up`}
                moveDownLabel={`Move ${item} down`}
                first={index === 0}
                last={index === items.length - 1}
                onMoveUp={() => move(index, index - 1)}
                onMoveDown={() => move(index, index + 1)}
            >
                {item}
            </SortableListItem>
        {/each}
    </SortableList>
</Story>
