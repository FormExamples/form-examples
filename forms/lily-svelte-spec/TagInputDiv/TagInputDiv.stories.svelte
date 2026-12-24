<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TagInputDiv from "./TagInputDiv.svelte";

    const { Story } = defineMeta({
        title: "Headless/TagInputDiv",
        component: TagInputDiv,
    });
</script>

<script lang="ts">
    // A controlled draft (tasks.md P96-T16): onadd returns false for a duplicate, so the typed text stays in the field.
    let tags = $state(["Cardiology"]);
    let draft = $state("");
    let note = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Tag Input" }}
/>

<Story
    name="Rejects a duplicate"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Add a tag" });
        await userEvent.type(field, "Cardiology{Enter}");
        await expect(field).toHaveValue("Cardiology");
        await expect(canvas.getByRole("status")).toHaveTextContent("Cardiology is already a tag");
        await userEvent.clear(field);
        await userEvent.type(field, "Radiology{Enter}");
        await expect(field).toHaveValue("");
        await expect(canvas.getByText("Radiology")).toBeInTheDocument();
    }}
    tags={["!autodocs"]}
>
    <TagInputDiv
        label="Add a tag"
        bind:value={draft}
        onadd={(tag) => {
            if (tags.some((t) => t.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
                note = `${tag} is already a tag`;
                return false;
            }
            tags = [...tags, tag];
            note = "";
        }}
    >
        {#each tags as tag (tag)}<span class="tag">{tag}</span>{/each}
    </TagInputDiv>
    <p role="status">{note}</p>
</Story>

<Story
    name="Read only"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Topics" });
        field.focus();
        await userEvent.keyboard("{Enter}");
        await userEvent.paste("Policy,Research");
        await expect(field).toHaveValue("Education");
    }}
>
    <TagInputDiv
        label="Topics"
        value="Education"
        inputAttributes={{ readonly: true }}
        parse={(text) => text.split(",")}
    />
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
    }}
>
    <TagInputDiv
        label="Topics"
        disabled
    />
</Story>

<Story
    name="Reset draft"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Topic" });
        await userEvent.clear(field);
        await userEvent.type(field, "History");
        await expect(field).toHaveValue("History");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveValue("Travel"));
    }}
>
    <form>
        <TagInputDiv
            label="Topic"
            value="Travel"
        /><button type="reset">Reset</button>
    </form>
</Story>
