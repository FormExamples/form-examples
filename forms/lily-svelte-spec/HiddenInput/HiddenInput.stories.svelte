<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import HiddenInput from "./HiddenInput.svelte";
    import Form from "../Form/Form.svelte";
    const { Story } = defineMeta({ title: "Headless/HiddenInput", component: HiddenInput });
</script>

<script lang="ts">
    let revision = $state("1");
    let submitted = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Update draft" });
        await expect(form.querySelector('input[name="revision"]')).toHaveAttribute(
            "type",
            "hidden",
        );
        await userEvent.click(canvas.getByRole("button", { name: "Use latest revision" }));
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await userEvent.click(canvas.getByRole("button", { name: "Save" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("2");
    }}
>
    <Form
        label="Update draft"
        onsubmit={(event) => {
            submitted = String(new FormData(event.currentTarget).get("revision"));
        }}
    >
        <HiddenInput
            name="revision"
            value={revision}
        />
        <button
            type="button"
            onclick={() => (revision = "2")}>Use latest revision</button
        >
        <button type="reset">Reset</button>
        <button type="submit">Save</button>
    </Form>
    <p role="status">{submitted}</p>
</Story>
