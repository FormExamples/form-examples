<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import ActionBarButton from "../ActionBarButton/ActionBarButton.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ActionBar from "./ActionBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/ActionBar",
        component: ActionBar,
    });
</script>

<script lang="ts">
    let available = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("button", { name: "Archive" });
        const second = canvas.getByRole("button", { name: "Move" });
        const last = canvas.getByRole("button", { name: "Delete" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include Archive" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("button", { name: "Archive" })).toHaveAttribute(
            "tabindex",
            "-1",
        );
        second.focus();
        await userEvent.keyboard("{End}");
        await expect(last).toHaveFocus();
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={available}
            /> Include Archive</label
        >
        <ActionBar
            label="Bulk actions"
            selectedCount={3}
            selectedCountLabel="3 selected"
        >
            {#if available}<ActionBarButton label="Archive">Archive</ActionBarButton>{/if}
            <ActionBarButton label="Move">Move</ActionBarButton>
            <ActionBarButton label="Delete">Delete</ActionBarButton>
        </ActionBar>
    </div>
</Story>

<Story
    name="No clear label"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("button")).toHaveLength(1);
        await expect(canvas.getByRole("button", { name: "Move" })).toHaveAttribute("tabindex", "0");
    }}
>
    <ActionBar
        label="Bulk actions"
        selectedCount={2}
        selectedCountLabel="2 selected"
        clearSelectionLabel=" "
        onClearSelection={() => {}}
    >
        <ActionBarButton label="Move">Move</ActionBarButton>
    </ActionBar>
</Story>
