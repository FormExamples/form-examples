<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Form from "./Form.svelte";
    const { Story } = defineMeta({ title: "Headless/Form", component: Form });
</script>

<script lang="ts">
    let approved = $state(false);
    let saved = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByRole("textbox", { name: "Display name" });
        await userEvent.type(field, "Alex{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
        await userEvent.click(canvas.getByRole("checkbox", { name: "Confirm changes" }));
        await userEvent.click(canvas.getByRole("button", { name: "Save" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("Alex");
    }}
>
    <Form
        label="Profile"
        onsubmitcapture={(event) => {
            if (!approved) event.preventDefault();
        }}
        onsubmit={(event) => {
            saved = String(new FormData(event.currentTarget).get("name") ?? "");
        }}
    >
        <label
            >Display name <input
                name="name"
                required
            /></label
        >
        <label
            ><input
                type="checkbox"
                bind:checked={approved}
            /> Confirm changes</label
        >
        <button type="submit">Save</button>
    </Form>
    <p role="status">{saved}</p>
</Story>
