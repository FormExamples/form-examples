<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Diff from "./Diff.svelte";
    const { Story } = defineMeta({
        title: "Headless/Diff",
        component: Diff,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
>
    <Diff label="Diff example">
        <span>Diff example</span>
    </Diff>
</Story>

<!-- Two labelled values of one field and a choice between them (tasks.md P96-T18; recipe diff/record-comparison). Each side
     is a dl, so a stacked side keeps its source above its value; each radio is named by its source and the field. -->
<Story
    name="Record comparison"
    tags={["!dev"]}
>
    <h3 id="story-diff-field">Title</h3>
    <Diff aria-labelledby="story-diff-field">
        <dl class="diff-side">
            <dt class="diff-side-label">
                <label>
                    <input
                        type="radio"
                        name="story-diff-title"
                        value="mine"
                        aria-labelledby="story-diff-mine story-diff-field"
                    />
                    <span id="story-diff-mine">Your version</span>
                </label>
            </dt>
            <dd class="diff-side-value">Online repeat prescriptions</dd>
        </dl>
        <dl class="diff-side">
            <dt class="diff-side-label">
                <label>
                    <input
                        type="radio"
                        name="story-diff-title"
                        value="theirs"
                        aria-labelledby="story-diff-theirs story-diff-field"
                    />
                    <span id="story-diff-theirs">Published version</span>
                </label>
            </dt>
            <dd class="diff-side-value"><i>No value</i></dd>
        </dl>
    </Diff>
</Story>
