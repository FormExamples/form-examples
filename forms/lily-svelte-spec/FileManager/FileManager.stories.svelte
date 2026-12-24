<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FileManager from "./FileManager.svelte";
    import FileDialog from "../FileDialog/FileDialog.svelte";
    const { Story } = defineMeta({ title: "Headless/FileManager", component: FileManager });
</script>

<script lang="ts">
    let open = $state(false);
    let selected = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Choose a file" });
        await expect(canvas.getByRole("region", { name: "Project files" })).toContainElement(
            trigger,
        );
        await userEvent.click(trigger);
        await userEvent.click(canvas.getByRole("button", { name: "Budget.csv" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("Budget.csv");
        await waitFor(() => expect(trigger).toHaveFocus());
        await expect(canvas.queryByRole("dialog")).toBeNull();
    }}
>
    <FileManager label="Project files">
        <button
            type="button"
            onclick={() => (open = true)}>Choose a file</button
        >
        <p role="status">{selected}</p>
        <FileDialog
            label="Recent files"
            bind:open
        >
            {#each ["Proposal.pdf", "Budget.csv"] as file}
                <button
                    type="button"
                    onclick={() => {
                        selected = file;
                        open = false;
                    }}>{file}</button
                >
            {/each}
            <button
                type="button"
                onclick={() => (open = false)}>Cancel</button
            >
        </FileDialog>
    </FileManager>
</Story>
