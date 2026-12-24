<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import ToolBarButton from "../ToolBarButton/ToolBarButton.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ToolBar from "./ToolBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/ToolBar",
        component: ToolBar,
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
        const first = canvas.getByRole("button", { name: "Bold" });
        const second = canvas.getByRole("button", { name: "Italic" });
        const last = canvas.getByRole("button", { name: "Underline" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include Bold" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await userEvent.click(toggle);
        await expect(canvas.getByRole("button", { name: "Bold" })).toHaveAttribute(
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
            /> Include Bold</label
        >
        <ToolBar
            label="Formatting"
            aria-orientation="vertical"
        >
            {#if available}<ToolBarButton>Bold</ToolBarButton>{/if}
            <ToolBarButton>Italic</ToolBarButton>
            <ToolBarButton>Underline</ToolBarButton>
        </ToolBar>
    </div>
</Story>
