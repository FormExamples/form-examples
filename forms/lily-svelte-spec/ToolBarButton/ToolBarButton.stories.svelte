<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import ToolBar from "../ToolBar/ToolBar.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ToolBarButton from "./ToolBarButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/ToolBarButton",
        component: ToolBarButton,
    });
</script>

<script lang="ts">
    let allowed = $state(false);
    let done = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const action = canvas.getByRole("button", { name: "Paste" });
        await expect(action).toHaveAttribute("aria-disabled", "true");
        await expect(action).toHaveAttribute("tabindex", "-1");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow Paste" }));
        await expect(action).toHaveAttribute("tabindex", "0");
        action.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Pasted");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={allowed}
            /> Allow Paste</label
        >
        <ToolBar label="Actions">
            <ToolBarButton
                aria-disabled={!allowed}
                onclick={() => (done = true)}>Paste</ToolBarButton
            >
        </ToolBar>
        <output>{done ? "Pasted" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Paste" })).toBeDisabled();
    }}
>
    <ToolBar label="Actions">
        <ToolBarButton disabled>Paste</ToolBarButton>
    </ToolBar>
</Story>
