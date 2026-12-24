<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import InputWithMask from "./InputWithMask.svelte";

    const { Story } = defineMeta({
        title: "Headless/InputWithMask",
        component: InputWithMask,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let draft = $state("00");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        label: "Phone number, ten digits",
        mask: "(___) ___-____",
        value: "",
    }}
/>

<Story
    name="Edit and reset"
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByRole("textbox", { name: "Booking code, four digits" });
        await expect(input).toHaveAccessibleDescription("Keep any leading zeros.");
        await userEvent.type(input, "12");
        await expect(canvas.getByRole("status")).toHaveTextContent("0012");
        await userEvent.click(canvas.getByRole("button"));
        await expect(input).toHaveValue("00");
        await expect(canvas.getByRole("status")).toHaveTextContent(/^00$/);
    }}
>
    <form>
        <label for={hint + "-code"}>Booking code, four digits</label>
        <p id={hint}>Keep any leading zeros.</p>
        <InputWithMask
            aria-describedby={hint}
            inputId={hint + "-code"}
            mask="0000"
            bind:value={draft}
        />
        <button type="reset">Reset</button>
    </form>
    <output>{draft}</output>
</Story>
