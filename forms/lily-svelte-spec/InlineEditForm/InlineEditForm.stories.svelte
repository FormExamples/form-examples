<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import InlineEditForm from "./InlineEditForm.svelte";

    const { Story } = defineMeta({
        title: "Headless/InlineEditForm",
        component: InlineEditForm,
    });
</script>

<script lang="ts">
    // Inline creation (tasks.md P96-T16): closeOnSubmit={false} keeps the form open, so each addition starts a fresh
    // draft in the same field, and a rejected title stays as typed.
    let editing = $state(true);
    let cancelled = $state(false);
    let adding = $state(true);
    let title = $state("");
    let added = $state<string[]>([]);
    let error = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox");
        await userEvent.type(input, "Draft{Escape}");
        await expect(input).toHaveValue("");
        await userEvent.keyboard("{Escape}");
        await expect(canvas.queryByRole("form")).toBeNull();
        await expect(canvas.getByRole("status")).toHaveTextContent("Cancelled");
    }}
>
    <InlineEditForm
        label="Rename item"
        bind:editing
        oncancel={() => (cancelled = true)}
        onkeydown={(event) => {
            const field = event.target;
            if (
                event.key === "Escape" &&
                !event.isComposing &&
                field instanceof HTMLInputElement &&
                field.value
            ) {
                event.preventDefault();
                field.value = "";
            }
        }}
    >
        <label>New name <input name="name" /></label>
        <button type="submit">Save</button>
    </InlineEditForm>
    <p role="status">{cancelled ? "Cancelled" : ""}</p>
</Story>

<Story
    name="Inline creation"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox");
        await userEvent.type(field, " {Enter}");
        await expect(field).toHaveAttribute("aria-invalid", "true");
        await userEvent.type(field, " Apples{Enter}");
        await expect(canvas.getByRole("listitem")).toHaveTextContent("Apples");
        await expect(field).toHaveValue("");
        await expect(field).toHaveFocus();
    }}
    tags={["!autodocs"]}
>
    <ul>
        {#each added as item, index (index)}<li>{item}</li>{/each}
    </ul>
    <InlineEditForm
        label="Add an item"
        bind:editing={adding}
        closeOnSubmit={false}
        onsubmit={(event) => {
            const tidied = String(new FormData(event.currentTarget).get("title") ?? "").trim();
            if (!tidied) {
                error = "Enter a title";
                return;
            }
            added = [...added, tidied];
            title = "";
            error = "";
        }}
    >
        <label for="story-inline-create-title">Title</label>
        <input
            id="story-inline-create-title"
            name="title"
            bind:value={title}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? "story-inline-create-error" : undefined}
        />
        {#if error}<p id="story-inline-create-error">{error}</p>{/if}
        <button type="submit">Add</button>
    </InlineEditForm>
</Story>
