<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import TabBar from "../TabBar/TabBar.svelte";
    import TabPanel from "../TabPanel/TabPanel.svelte";
    import TabBarButton from "./TabBarButton.svelte";
    const { Story } = defineMeta({ title: "Headless/TabBarButton", component: TabBarButton });
</script>

<script lang="ts">
    const id = $props.id();
    let preview = $state(false);
    let historyAvailable = $state(false);
    let saved = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        canvas.getByRole("tab", { name: "Edit" }).focus();
        await userEvent.keyboard("{ArrowRight}{Enter}");
        await expect(canvas.getByRole("tabpanel", { name: "Preview" })).toBeVisible();
        await expect(canvas.getByRole("status")).toHaveTextContent("Unsaved");
    }}
>
    <form
        onsubmit={(event) => {
            event.preventDefault();
            saved = true;
        }}
    >
        <TabBar label="Draft">
            <TabBarButton
                controls={id + "-edit"}
                selected={!preview}
                onclick={() => (preview = false)}>Edit</TabBarButton
            >
            <TabBarButton
                controls={id + "-preview"}
                selected={preview}
                onclick={() => (preview = true)}>Preview</TabBarButton
            >
        </TabBar>
        <TabPanel
            id={id + "-edit"}
            label="Edit"
            selected={!preview}>Draft text</TabPanel
        >
        <TabPanel
            id={id + "-preview"}
            label="Preview"
            selected={preview}>Article preview</TabPanel
        >
        <output>{saved ? "Saved" : "Unsaved"}</output>
    </form>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("tab", { name: "History" })).toBeDisabled();
    }}
>
    <TabBar label="Versions">
        <TabBarButton
            controls={id + "-current"}
            selected>Current</TabBarButton
        >
        <TabBarButton
            controls={id + "-history"}
            disabled>History</TabBarButton
        >
    </TabBar>
    <TabPanel
        id={id + "-current"}
        label="Current"
        selected>First draft</TabPanel
    >
    <TabPanel
        id={id + "-history"}
        label="History"
    />
</Story>

<Story
    name="History loading"
    asChild
    play={async ({ canvas, userEvent }) => {
        const current = canvas.getByRole("tab", { name: "Draft" });
        const history = canvas.getByRole("tab", { name: "History" });
        await expect(history).toHaveAttribute("aria-disabled", "true");
        current.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(current).toHaveFocus();
        await userEvent.click(canvas.getByRole("button", { name: "Load history" }));
        current.focus();
        await userEvent.keyboard("{ArrowRight}{Enter}");
        await expect(canvas.getByRole("tabpanel", { name: "History" })).toBeVisible();
    }}
>
    <div>
        <button
            type="button"
            onclick={() => (historyAvailable = true)}>Load history</button
        >
        <TabBar label="Revisions">
            <TabBarButton
                controls={id + "-draft"}
                selected={!preview}
                onclick={() => (preview = false)}>Draft</TabBarButton
            >
            <TabBarButton
                controls={id + "-previous"}
                selected={preview}
                aria-disabled={!historyAvailable}
                onclick={() => (preview = true)}>History</TabBarButton
            >
        </TabBar>
        <TabPanel
            id={id + "-draft"}
            label="Draft"
            selected={!preview}>Current draft</TabPanel
        >
        <TabPanel
            id={id + "-previous"}
            label="History"
            selected={preview}>Previous versions</TabPanel
        >
    </div>
</Story>
