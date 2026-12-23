<script
    module
    lang="ts"
>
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
    let adding = $state(true);
    let title = $state("");
    let added = $state<string[]>([]);
    let error = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Inline Edit Form" }}
>
    <p>Form content</p>
</Story>

<Story
    name="Inline creation"
    tags={["!autodocs"]}
>
    <ul>
        {#each added as item, index (index)}<li>{item}</li>{/each}
    </ul>
    <InlineEditForm
        label="Add an item"
        bind:editing={adding}
        closeOnSubmit={false}
        onsubmit={() => {
            const tidied = title.trim();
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
            bind:value={title}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={error ? "story-inline-create-error" : undefined}
        />
        {#if error}<p id="story-inline-create-error">{error}</p>{/if}
        <button type="submit">Add</button>
    </InlineEditForm>
</Story>
