<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TransferList from "./TransferList.svelte";

    const { Story } = defineMeta({
        title: "Headless/TransferList",
        component: TransferList,
    });
</script>

<script lang="ts">
    let assigned = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const add = canvas.getByRole("button", { name: "Add editor" });
        const remove = canvas.getByRole("button", { name: "Remove editor" });
        const selected = canvas.getByRole("listbox", { name: "Selected roles" });
        const available = canvas.getByRole("listbox", { name: "Available roles" });
        add.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(selected).toHaveFocus());
        await expect(selected).toHaveTextContent("Editor");
        await expect(add).toBeDisabled();
        remove.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(available).toHaveFocus());
        await expect(available).toHaveTextContent("Editor");
        await expect(remove).toBeDisabled();
    }}
>
    <TransferList
        label="Assign roles"
        sourceLabel="Available"
        targetLabel="Selected"
        >{#snippet source()}<select
                aria-label="Available roles"
                size="3"
                >{#if !assigned}<option>Editor</option>{/if}</select
            >{/snippet}{#snippet actions()}<button
                type="button"
                data-transfer-to="target"
                disabled={assigned}
                onclick={() => (assigned = true)}>Add editor</button
            ><button
                type="button"
                data-transfer-to="source"
                disabled={!assigned}
                onclick={() => (assigned = false)}>Remove editor</button
            >{/snippet}{#snippet target()}<select
                aria-label="Selected roles"
                size="3"
                >{#if assigned}<option>Editor</option>{/if}</select
            >{/snippet}</TransferList
    >
</Story>
