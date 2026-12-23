<script
    module
    lang="ts"
>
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
