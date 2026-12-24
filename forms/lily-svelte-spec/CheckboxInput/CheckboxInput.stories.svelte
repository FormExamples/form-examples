<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CheckboxInput from "./CheckboxInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/CheckboxInput",
        component: CheckboxInput,
    });
</script>

<script lang="ts">
    let checked = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Checkbox Input" }}
/>

<Story
    name="Restore the initial choice"
    asChild
    play={async ({ canvas, userEvent }) => {
        const box = canvas.getByRole("checkbox", { name: "Email updates" });
        await expect(box).toHaveAttribute("type", "checkbox");
        await expect(box).toBeChecked();
        await userEvent.click(box);
        await expect(canvas.getByRole("status")).toHaveTextContent("Off");

        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("On"));
        await expect(box).toBeChecked();
    }}
>
    <form>
        <label
            ><CheckboxInput
                name="updates"
                bind:checked
            />Email updates</label
        >
        <p role="status">{checked ? "On" : "Off"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>
