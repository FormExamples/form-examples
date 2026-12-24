<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ResetInput from "./ResetInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/ResetInput",
        component: ResetInput,
    });
</script>

<script lang="ts">
    let ready = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button", { name: "Restore title" });
        await expect(control).toHaveAttribute("aria-disabled", "true");
        const title = canvas.getByRole("textbox", { name: "Title" });
        await userEvent.clear(title);
        await userEvent.type(title, "Edited");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow reset" }));
        await expect(control).toHaveAttribute("aria-disabled", "false");
        control.focus();
        await userEvent.keyboard("{Enter}");
        await expect(title).toHaveValue("Draft");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={ready}
            /> Allow reset</label
        >
        <form>
            <label
                >Title <input
                    type="text"
                    value="Draft"
                /></label
            ><ResetInput
                value="Restore title"
                aria-disabled={!ready}
            />
        </form>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Restore title" })).toBeDisabled();
    }}
>
    <ResetInput
        value="Restore title"
        disabled
    />
</Story>
