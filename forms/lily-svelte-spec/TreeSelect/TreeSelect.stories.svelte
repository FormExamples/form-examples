<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TreeSelect from "./TreeSelect.svelte";

    const { Story } = defineMeta({
        title: "Headless/TreeSelect",
        component: TreeSelect,
    });
</script>

<script lang="ts">
    let value = $state<string>();
    let expanded = $state(false);
    let veto = $state(false);
    let locked = $state(false);
    let panelOpen = $state(true);
    const hint = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("combobox", { name: "Topics" });
        await userEvent.click(trigger);
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(canvas.getByRole("tree").parentElement).toHaveAttribute(
            "id",
            trigger.getAttribute("aria-controls"),
        );
        await userEvent.keyboard("[Space]{ArrowDown}[Space]");
        await expect(trigger).toHaveTextContent("Arts, Science");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).toHaveFocus();
        await userEvent.click(canvas.getByRole("checkbox"));
        await userEvent.click(trigger);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }}
>
    <TreeSelect
        multiple
        label="Topics"
        placeholder="Choose topics"
        onSelect={({ selected }) => (value = selected.join(", ") || undefined)}
        {value}
        bind:expanded
        onclick={(event) => {
            if (veto) event.preventDefault();
        }}
    >
        <ul
            role="tree"
            aria-label="Topics"
        >
            <li
                role="treeitem"
                aria-selected="false"
                tabindex="-1"
            >
                Arts
            </li>
            <li
                role="treeitem"
                aria-selected="false"
                tabindex="-1"
            >
                Science
            </li>
        </ul>
    </TreeSelect>
    <label
        ><input
            type="checkbox"
            bind:checked={veto}
        />Cancel trigger clicks</label
    >
    <p role="status">{expanded ? "Open" : "Closed"}</p>
</Story>

<Story
    name="Disable an open panel"
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("combobox", { name: "Department" });
        await expect(trigger).toHaveAccessibleDescription("Choose a department.");
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(canvas.getByRole("tree")).toBeVisible();
        await expect(canvas.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
        const lock = canvas.getByRole("checkbox", { name: "Lock selection" });
        await userEvent.click(lock);
        await expect(trigger).toBeDisabled();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(canvas.queryByRole("tree")).not.toBeInTheDocument();
        await userEvent.click(lock);
        await expect(trigger).toBeEnabled();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        trigger.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByRole("treeitem")).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveFocus();
    }}
>
    <p id={hint}>Choose a department.</p>
    <TreeSelect
        aria-label="Department"
        aria-describedby={hint}
        placeholder="Choose"
        multiple
        disabled={locked}
        bind:expanded={panelOpen}
    >
        <ul
            role="tree"
            aria-label="Departments"
        >
            <li
                role="treeitem"
                aria-selected="false"
                tabindex="-1"
            >
                Support
            </li>
        </ul>
    </TreeSelect>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        />Lock selection</label
    >
</Story>
