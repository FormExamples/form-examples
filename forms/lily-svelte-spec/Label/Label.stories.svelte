<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Label from "./Label.svelte";
    import CheckboxInput from "../CheckboxInput/CheckboxInput.svelte";
    const { Story } = defineMeta({ title: "Headless/Label", component: Label });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const box = canvas.getByRole("checkbox", { name: "Send a receipt" });
        await userEvent.click(canvas.getByText("Send a receipt"));
        await expect(box).toBeChecked();
    }}
>
    <Label><CheckboxInput name="receipt" />Send a receipt</Label>
</Story>
