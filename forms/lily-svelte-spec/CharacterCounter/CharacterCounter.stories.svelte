<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CharacterCounter from "./CharacterCounter.svelte";
    const { Story } = defineMeta({
        title: "Headless/CharacterCounter",
        component: CharacterCounter,
    });
</script>

<script lang="ts">
    let title = $state("");
    let summary = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Title" });
        const status = canvas.getByRole("status", { name: "Title characters" });
        await userEvent.type(input, "Longer title");
        await waitFor(() => expect(status).toHaveTextContent("12 / 10"));
        await userEvent.clear(input);
        await expect(status.textContent).toBe("");
        await userEvent.type(input, "Short");
        await expect(status.textContent).toBe("");
    }}
>
    <label>Title <input bind:value={title} /></label>
    <CharacterCounter
        count={title.length}
        max={10}
        threshold={8}
        label="Title characters"
        announceDelay={200}
    />
</Story>

<Story
    name="Immediate"
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.type(canvas.getByRole("textbox", { name: "Summary" }), "Yes");
        await expect(canvas.getByRole("status")).toHaveTextContent("3 / 10");
    }}
>
    <label>Summary <input bind:value={summary} /></label>
    <CharacterCounter
        count={summary.length}
        max={10}
        announceDelay={0}
    />
</Story>
