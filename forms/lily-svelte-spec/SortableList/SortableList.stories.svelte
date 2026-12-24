<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SortableList from "./SortableList.svelte";
    import SortableListItem from "../SortableListItem/SortableListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/SortableList", component: SortableList });
</script>

<script lang="ts">
    let items = $state([
        { id: 1, name: "Location" },
        { id: 2, name: "Price" },
        { id: 3, name: "Size" },
    ]);
    let announcement = $state("");
    function move(from: number, to: number) {
        if (to < 0 || to >= items.length) return;
        const [item] = items.splice(from, 1);
        items.splice(to, 0, item);
        announcement = `${item.name} moved to position ${to + 1} of ${items.length}.`;
    }
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const up = canvas.getByRole("button", { name: "Move Price up" });
        up.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getAllByRole("listitem")[0]).toContainElement(up);
        await expect(up).toHaveFocus();
        await expect(up).toHaveAttribute("aria-disabled", "true");
        await expect(canvas.getByRole("status")).toHaveTextContent(
            "Price moved to position 1 of 3.",
        );
    }}
>
    <SortableList label="Your priorities, most important first">
        {#each items as item, index (item.id)}
            <SortableListItem
                moveUpLabel={`Move ${item.name} up`}
                moveDownLabel={`Move ${item.name} down`}
                first={index === 0}
                last={index === items.length - 1}
                onMoveUp={() => move(index, index - 1)}
                onMoveDown={() => move(index, index + 1)}
            >
                {item.name}
            </SortableListItem>
        {/each}
    </SortableList>
    <p role="status">{announcement}</p>
</Story>
