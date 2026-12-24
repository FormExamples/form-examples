<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CheckboxGroup from "./CheckboxGroup.svelte";
    import CheckboxInput from "../CheckboxInput/CheckboxInput.svelte";
    const { Story } = defineMeta({ title: "Headless/CheckboxGroup", component: CheckboxGroup });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getByRole("group", { name: "Send updates by" })).toBeInTheDocument();
        const sms = canvas.getByRole("checkbox", { name: "Text message" });
        await userEvent.click(sms);
        await expect(sms).toBeChecked();
        await expect(canvas.getByRole("checkbox", { name: "Email" })).toBeChecked();
    }}
>
    <CheckboxGroup
        ><legend>Send updates by</legend><label
            ><CheckboxInput
                name="channel"
                value="email"
                checked
            />Email</label
        ><label
            ><CheckboxInput
                name="channel"
                value="sms"
            />Text message</label
        ></CheckboxGroup
    >
</Story>
