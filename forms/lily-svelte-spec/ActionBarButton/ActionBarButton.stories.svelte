<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import ActionBar from "../ActionBar/ActionBar.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ActionBarButton from "./ActionBarButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/ActionBarButton",
        component: ActionBarButton,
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
        const action = canvas.getByRole("button", { name: "Move" });
        await expect(action).toHaveAttribute("aria-disabled", "true");
        await expect(action).toHaveAttribute("tabindex", "-1");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow Move" }));
        await expect(action).toHaveAttribute("tabindex", "0");
        action.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Moved");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={allowed}
            /> Allow Move</label
        >
        <ActionBar
            label="Actions"
            selectedCount={2}
            selectedCountLabel="2 selected"
        >
            <ActionBarButton
                label="Move"
                aria-disabled={!allowed}
                onclick={() => (done = true)}>Move</ActionBarButton
            >
        </ActionBar>
        <output>{done ? "Moved" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Move" })).toBeDisabled();
    }}
>
    <ActionBar
        label="Actions"
        selectedCount={2}
        selectedCountLabel="2 selected"
    >
        <ActionBarButton
            label="Move"
            disabled>Move</ActionBarButton
        >
    </ActionBar>
</Story>
