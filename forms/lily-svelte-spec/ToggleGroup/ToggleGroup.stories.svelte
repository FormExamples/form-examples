<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ToggleGroup from "./ToggleGroup.svelte";
    import ToggleButton from "../ToggleButton/ToggleButton.svelte";
    const { Story } = defineMeta({ title: "Headless/ToggleGroup", component: ToggleGroup });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const bold = canvas.getByRole("button", { name: "Bold" });
        await userEvent.click(bold);
        await expect(bold).toHaveAttribute("aria-pressed", "true");
        await expect(canvas.getByRole("button", { name: "Italic" })).toHaveAttribute(
            "aria-pressed",
            "false",
        );
    }}
>
    <ToggleGroup label="Text formatting"
        ><ToggleButton label="Bold">Bold</ToggleButton><ToggleButton label="Italic"
            >Italic</ToggleButton
        ></ToggleGroup
    >
</Story>
