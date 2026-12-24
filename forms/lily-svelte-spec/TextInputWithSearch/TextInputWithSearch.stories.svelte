<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TextInputWithSearch from "./TextInputWithSearch.svelte";

    const { Story } = defineMeta({
        title: "Headless/TextInputWithSearch",
        component: TextInputWithSearch,
    });
</script>

<script lang="ts">
    let query = $state("");
    let term = $state("Guidelines");
    let searches = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Site search", inputLabel: "Query", searchLabel: "Search" }}
/>

<Story
    name="Required"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Document title" });
        const button = canvas.getByRole("button", { name: "Search" });
        const result = canvas.getByRole("status");
        await userEvent.click(button);
        await expect(field).toBeInvalid();
        await expect(result).toHaveTextContent("No search yet");
        await userEvent.type(field, "Policy{Enter}");
        await expect(result).toHaveTextContent("Searched for Policy");
        await userEvent.clear(field);
        await userEvent.type(field, "Guidelines");
        await userEvent.click(button);
        await expect(result).toHaveTextContent("Searched for Guidelines");
    }}
>
    <TextInputWithSearch
        label="Document search"
        inputLabel="Document title"
        searchLabel="Search"
        required
        onsearch={(text) => (query = `Searched for ${text}`)}
    />
    <p role="status">{query || "No search yet"}</p>
</Story>
<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    }}
>
    <TextInputWithSearch
        label="Document search"
        inputLabel="Document title"
        searchLabel="Search"
        disabled
    />
</Story>

<Story
    name="Reset a saved query"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Title" });
        await userEvent.clear(field);
        await userEvent.type(field, "Schedules");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(field).toHaveValue("Guidelines");
        await expect(canvas.getByRole("status")).toHaveTextContent("Guidelines · 0 searches");
    }}
>
    <form>
        <TextInputWithSearch
            label="Documents"
            inputLabel="Title"
            searchLabel="Find"
            bind:value={term}
            onsearch={() => searches++}
        />
        <p role="status">{term} · {searches} searches</p>
        <button type="reset">Reset</button>
    </form>
</Story>
