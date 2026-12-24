<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Option from "./Option.svelte";
    import Select from "../Select/Select.svelte";
    const { Story } = defineMeta({ title: "Headless/Option", component: Option });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const select = canvas.getByRole("combobox", { name: "Delivery" });
        await expect(select).toHaveValue("express");
        await expect(canvas.getByRole("option", { name: "Collection" })).toBeDisabled();
        await userEvent.selectOptions(select, "standard");
        await expect(select).toHaveValue("standard");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await expect(select).toHaveValue("express");
    }}
>
    <form>
        <label
            >Delivery <Select name="delivery"
                ><Option value="standard">Standard</Option><Option
                    value="express"
                    selected>Express</Option
                ><Option
                    value="collection"
                    disabled>Collection</Option
                ></Select
            ></label
        ><button type="reset">Reset</button>
    </form>
</Story>
