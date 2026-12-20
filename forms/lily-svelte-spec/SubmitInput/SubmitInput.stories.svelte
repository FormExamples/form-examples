<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SubmitInput from "./SubmitInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/SubmitInput",
        component: SubmitInput,
    });
</script>

<script lang="ts">
    let ready = $state(false);
    let saved = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button", { name: "Save draft" });
        await expect(control).toHaveAttribute("aria-disabled", "true");

        await userEvent.click(canvas.getByRole("checkbox", { name: "Ready to save" }));
        await expect(control).toHaveAttribute("aria-disabled", "false");
        control.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={ready}
            /> Ready to save</label
        >
        <form
            onsubmit={(event) => {
                event.preventDefault();
                saved = true;
            }}
        >
            <SubmitInput
                value="Save draft"
                aria-disabled={!ready}
            />
        </form>
        <output>{saved ? "Saved" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Save draft" })).toBeDisabled();
    }}
>
    <SubmitInput
        value="Save draft"
        disabled
    />
</Story>
