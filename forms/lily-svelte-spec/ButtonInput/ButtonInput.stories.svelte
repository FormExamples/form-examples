<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ButtonInput from "./ButtonInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/ButtonInput",
        component: ButtonInput,
    });
</script>

<script lang="ts">
    let ready = $state(false);
    let rows = $state(1);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button", { name: "Add row" });
        await expect(control).toHaveAttribute("aria-disabled", "true");

        await userEvent.click(canvas.getByRole("checkbox", { name: "Allow editing" }));
        await expect(control).toHaveAttribute("aria-disabled", "false");
        control.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("2 rows");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={ready}
            /> Allow editing</label
        >
        <ButtonInput
            value="Add row"
            aria-disabled={!ready}
            onclick={() => rows++}
        />
        <output>{rows} {rows === 1 ? "row" : "rows"}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Add row" })).toBeDisabled();
    }}
>
    <ButtonInput
        value="Add row"
        disabled
    />
</Story>
