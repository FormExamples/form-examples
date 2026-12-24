<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ButtonGroup from "./ButtonGroup.svelte";
    const { Story } = defineMeta({ title: "Headless/ButtonGroup", component: ButtonGroup });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const title = canvas.getByRole("textbox", { name: "Title" });
        await userEvent.type(title, " copy");
        const save = canvas.getByRole("button", { name: "Save" });
        save.focus();
        await userEvent.tab();
        await expect(canvas.getByRole("button", { name: "Reset" })).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await expect(title).toHaveValue("Draft");
    }}
>
    <form onsubmit={(event) => event.preventDefault()}>
        <label
            >Title <input
                name="title"
                value="Draft"
            /></label
        ><ButtonGroup label="Edit actions"
            ><button type="submit">Save</button><button type="reset">Reset</button></ButtonGroup
        >
    </form>
</Story>
