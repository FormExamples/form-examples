<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Editable from "./Editable.svelte";

    const { Story } = defineMeta({
        title: "Headless/Editable",
        component: Editable,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let title = $state("Budget");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Document title" }));
        await expect(canvas.getByRole("textbox")).toHaveFocus();
        await userEvent.keyboard("Budget{Enter}");
        await expect(canvas.getByRole("button")).toHaveTextContent("Budget");
        await expect(canvas.getByRole("button")).toHaveFocus();
        await userEvent.keyboard("{Enter} draft{Escape}");
        await expect(canvas.getByRole("button")).toHaveTextContent("Budget");
    }}
>
    <Editable label="Document title" />
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button")).toBeDisabled();
    }}
>
    <Editable
        label="Document title"
        disabled
    />
</Story>

<Story
    name="Reset the draft"
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Budget, Document title" });
        await expect(button).toHaveAccessibleDescription("Press Enter to save.");
        await userEvent.click(button);
        const field = canvas.getByRole("textbox", { name: "Document title" });
        await expect(field).toHaveAccessibleDescription("Press Enter to save.");
        await userEvent.clear(field);
        await userEvent.type(field, "Forecast{Enter}");
        await userEvent.click(canvas.getByRole("button", { name: "Forecast, Document title" }));
        await userEvent.keyboard(" draft");
        await userEvent.click(canvas.getByRole("button", { name: "Reset draft" }));
        const editor = canvas.getByRole("textbox");
        await expect(editor).toHaveValue("Forecast");
        await userEvent.click(editor);
        await userEvent.keyboard("{Enter}");
        await expect(
            canvas.getByRole("button", { name: "Forecast, Document title" }),
        ).toHaveFocus();
    }}
>
    <form>
        <p id={hint}>Press Enter to save.</p>
        <Editable
            aria-label="Document title"
            aria-describedby={hint}
            bind:value={title}
        />
        <button type="reset">Reset draft</button>
    </form>
</Story>

<Story
    name="Disabled fieldset"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Document title" });
        await expect(field).toBeDisabled();
        await userEvent.click(field);
        await expect(field).toHaveValue("Budget");
    }}
>
    <fieldset disabled>
        <legend>Archived document</legend>
        <Editable
            editing
            label="Document title"
            value="Budget"
        />
    </fieldset>
</Story>
