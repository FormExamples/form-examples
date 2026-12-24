<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PinInputDiv from "./PinInputDiv.svelte";

    const { Story } = defineMeta({
        title: "Headless/PinInputDiv",
        component: PinInputDiv,
    });
</script>

<script lang="ts">
    let code = $state("");
    let size = $state(4);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Enter PIN" }}
/>

<Story
    name="Paste and replace"
    asChild
    play={async ({ canvas, userEvent }) => {
        const fields = canvas.getAllByRole("textbox");
        fields[0].focus();
        await userEvent.paste("0123");
        await expect(fields[3]).toHaveFocus();
        await expect(fields[0]).toHaveValue("0");
        await expect(fields[3]).toHaveValue("3");
        await userEvent.keyboard("{ArrowLeft}{Backspace}");
        await expect(fields[2]).toHaveValue("");
        await expect(fields[3]).toHaveValue("3");
        await userEvent.keyboard("8");
        await expect(fields[2]).toHaveValue("8");
        await userEvent.click(canvas.getByRole("button", { name: "Use six digits" }));
        await expect(canvas.getAllByRole("textbox")).toHaveLength(6);
        await expect(canvas.getByRole("textbox", { name: "Digit 4 of 6" })).toHaveValue("3");
        await userEvent.click(canvas.getByRole("button", { name: "Clear code" }));
        for (const field of canvas.getAllByRole("textbox")) await expect(field).toHaveValue("");
    }}
>
    <PinInputDiv
        label="Verification code"
        digitLabel={(position, total) => `Digit ${position} of ${total}`}
        length={size}
        bind:value={code}
    />
    <button
        type="button"
        onclick={() => (size = 6)}>Use six digits</button
    >
    <button
        type="button"
        onclick={() => (code = "")}>Clear code</button
    >
</Story>

<Story
    name="Reset"
    asChild
    play={async ({ canvas, userEvent }) => {
        const [first, second] = canvas.getAllByRole("textbox", { name: "Enter PIN" });
        first.focus();
        await userEvent.keyboard("97");
        await expect(second).toHaveValue("7");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(second).toHaveValue(""));
        await expect(first).toHaveValue("1");
        second.focus();
        await userEvent.keyboard("8");
        await expect(second).toHaveValue("8");
        await expect(first).toHaveValue("1");
    }}
>
    <form>
        <PinInputDiv
            label="Enter PIN"
            digitLabel={() => ""}
            value="1"
        /><button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        for (const field of canvas.getAllByRole("textbox")) await expect(field).toBeDisabled();
    }}
>
    <PinInputDiv
        label="Enter PIN"
        disabled
    />
</Story>
