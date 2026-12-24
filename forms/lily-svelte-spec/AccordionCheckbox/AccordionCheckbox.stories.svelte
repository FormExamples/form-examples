<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AccordionCheckbox from "./AccordionCheckbox.svelte";

    const { Story } = defineMeta({
        title: "Headless/AccordionCheckbox",
        component: AccordionCheckbox,
    });
</script>

<script lang="ts">
    let checked = $state(true);
</script>

<Story
    name="Default"
    args={{ label: "I have a follow-up question" }}
    tags={["autodocs", "!dev"]}
>
    <p>Tell us more in the text-area-input below.</p>
    <textarea aria-label="Your question"></textarea>
</Story>

<Story
    name="InitiallyChecked"
    args={{ label: "Subscribe to optional updates", checked: true }}
    tags={["autodocs", "!dev"]}
>
    <p>Choose your topics below.</p>
</Story>

<Story
    name="Restore the initial choice"
    asChild
    play={async ({ canvas, userEvent }) => {
        const box = canvas.getByRole("checkbox", { name: "Add a note" });
        await expect(box).toBeChecked();
        await userEvent.click(box);
        await expect(canvas.getByRole("status")).toHaveTextContent("Off");
        await expect(canvas.queryByRole("textbox")).toBeNull();
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("On"));
        await expect(box).toBeChecked();
        await expect(canvas.getByRole("textbox")).toBeVisible();
    }}
>
    <form>
        <AccordionCheckbox
            label="Add a note"
            bind:checked><label>Note <textarea></textarea></label></AccordionCheckbox
        >
        <p role="status">{checked ? "On" : "Off"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
