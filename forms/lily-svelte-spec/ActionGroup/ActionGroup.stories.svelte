<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ActionGroup from "./ActionGroup.svelte";

    import ToolBar from "../ToolBar/ToolBar.svelte";
    import Menu from "../Menu/Menu.svelte";
    const { Story } = defineMeta({
        title: "Headless/ActionGroup",
        component: ActionGroup,
    });
</script>

<script lang="ts">
    let readOnly = $state(false);
    let command = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Editing actions" }}
>
    <button type="button">Cut</button>
    <button type="button">Copy</button>
    <button type="button">Paste</button>
</Story>

<Story
    name="Overflow actions"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "More actions" });
        canvas.getByRole("button", { name: "Save" }).focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(trigger).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(canvas.getByRole("menuitem", { name: "Rename" })).toHaveFocus());
        await userEvent.keyboard("{ArrowDown}{Enter}");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
        await expect(trigger).toHaveFocus();
        await expect(canvas.getByRole("status")).toHaveTextContent("Duplicate");
    }}
>
    <ActionGroup
        label="File"
        overflowLabel="More actions"
    >
        <button
            type="button"
            onclick={() => (command = "Save")}>Save</button
        >
        {#snippet overflow()}
            <Menu label="More actions">
                <button
                    type="button"
                    role="menuitem"
                    onclick={() => (command = "Rename")}>Rename</button
                >
                <button
                    type="button"
                    role="menuitem"
                    onclick={() => (command = "Duplicate")}>Duplicate</button
                >
            </Menu>
        {/snippet}
    </ActionGroup>
    <p role="status">{command}</p>
</Story>

<Story
    name="Actions change"
    asChild
    play={async ({ canvas, userEvent }) => {
        const copy = canvas.getByRole("button", { name: "Copy" });
        await expect(copy).toHaveAttribute("tabindex", "-1");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Read only" }));
        await expect(canvas.getByRole("button", { name: "Cut" })).toBeDisabled();
        await expect(copy).toHaveAttribute("tabindex", "0");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={readOnly}
            /> Read only</label
        >
        <ActionGroup label="Edit">
            <button
                type="button"
                disabled={readOnly}>Cut</button
            ><button type="button">Copy</button>
        </ActionGroup>
    </div>
</Story>

<Story
    name="Grouped toolbar actions"
    asChild
    play={async ({ canvas, userEvent }) => {
        const save = canvas.getByRole("button", { name: "Save" });
        const undo = canvas.getByRole("button", { name: "Undo" });
        await expect(save).toHaveAttribute("tabindex", "0");
        save.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(undo).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(save).toHaveFocus();
        await expect(undo).toHaveAttribute("tabindex", "-1");
    }}
>
    <ToolBar label="Document">
        <button type="button">Save</button>
        <ActionGroup label="History">
            <button type="button">Undo</button>
            <button type="button">Redo</button>
        </ActionGroup>
    </ToolBar>
</Story>

<Story
    name="Group name for overflow"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Editing actions" })).toHaveAttribute(
            "aria-expanded",
            "false",
        );
    }}
>
    <ActionGroup label="Editing actions">
        {#snippet overflow()}<button type="button">Archive</button>{/snippet}
    </ActionGroup>
</Story>
