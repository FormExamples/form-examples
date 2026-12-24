<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ColorInput from "./ColorInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/ColorInput",
        component: ColorInput,
    });
</script>

<script lang="ts">
    let value = $state("#114477");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Accent colour");
        await expect(field).toHaveAccessibleName("Accent colour");
        await userEvent.click(canvas.getByRole("button", { name: "Set to #007744" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("#007744");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("#114477"));
        await expect(field).toHaveValue("#114477");
    }}
>
    <form>
        <label
            >Accent colour<ColorInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "#007744")}>Set to #007744</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Accent colour", disabled: true, value: "#114477" }}
/>
