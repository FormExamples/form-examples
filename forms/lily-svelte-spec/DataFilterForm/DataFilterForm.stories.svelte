<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DataFilterForm from "./DataFilterForm.svelte";
    const { Story } = defineMeta({ title: "Headless/DataFilterForm", component: DataFilterForm });
</script>

<script lang="ts">
    let applied = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("searchbox", { name: "Project name" });
        await userEvent.type(input, "Spring{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Spring");
        await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
        await expect(input).toHaveValue("");
        await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
    }}
>
    <DataFilterForm
        label="Filter projects"
        onsubmit={(event) => {
            applied = String(new FormData(event.currentTarget).get("query") ?? "");
        }}
        onreset={() => (applied = "")}
    >
        <label
            >Project name <input
                type="search"
                name="query"
            /></label
        >
        <button type="submit">Apply</button>
        <button type="reset">Clear</button>
    </DataFilterForm>
    <p role="status">{applied}</p>
</Story>
