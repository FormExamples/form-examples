<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.svelte";

    const { Story } = defineMeta({
        title: "Headless/TextAreaInputWithCharacterCounter",
        component: TextAreaInputWithCharacterCounter,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let note = $state("Draft");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Feedback", maxLength: 100 }}
/>

<Story
    name="Short limit"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Feedback" });
        await userEvent.type(field, "hello");
        await expect(field).toHaveValue("hell");
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("4 of 4"));
        await userEvent.clear(field);
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("0 of 4"));
    }}
>
    <TextAreaInputWithCharacterCounter
        label="Feedback"
        maxLength={4}
        counterTemplate={"{count} of {max}"}
        announceDelay={150}
    />
</Story>
<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("textbox")).toBeDisabled();
        await expect(canvas.getByRole("status")).toHaveTextContent("5 / 20");
    }}
>
    <TextAreaInputWithCharacterCounter
        label="Feedback"
        maxLength={20}
        value="Hello"
        disabled
    />
</Story>

<Story
    name="Reset with guidance"
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Delivery note" });
        await expect(field).toHaveAccessibleDescription(/Keep it brief/);
        await userEvent.type(field, " copy");
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("10 / 20"));
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(field).toHaveValue("Draft");
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("5 / 20"));
        await expect(field).toHaveAccessibleDescription(/Keep it brief/);
    }}
>
    <form>
        <p id={hint}>Keep it brief.</p>
        <TextAreaInputWithCharacterCounter
            aria-label="Delivery note"
            aria-describedby={hint}
            bind:value={note}
            maxLength={20}
            announceDelay={50}
        />
        <button type="reset">Reset</button>
    </form>
</Story>
