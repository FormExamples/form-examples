<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SignaturePad from "./SignaturePad.svelte";

    const { Story } = defineMeta({
        title: "Headless/SignaturePad",
        component: SignaturePad,
    });
</script>

<script lang="ts">
    const hintId = $props.id();
    let typedName = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Signature Pad" }}
>
    <p>Sign here</p>
</Story>

<Story
    name="Sign by keyboard"
    asChild
    play={async ({ canvas, userEvent }) => {
        const group = canvas.getByRole("group", { name: "Receipt" });
        await expect(group).toHaveAccessibleDescription(
            "I received the parcel. Enter your full name.",
        );
        const field = canvas.getByRole("textbox", { name: "Your name" });
        await userEvent.type(field, "Sam");
        await expect(canvas.getByRole("button", { name: "Clear" })).toBeEnabled();
        await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
        await waitFor(() => expect(canvas.getByRole("button", { name: "Clear" })).toBeDisabled());
        await expect(field).toHaveValue("");
    }}
>
    <form>
        <p id={hintId}>Enter your full name.</p>
        <SignaturePad
            label="Receipt"
            attestation="I received the parcel."
            aria-describedby={hintId}
            typedNameLabel="Your name"
            name="signer"
            bind:typedName
        />
        <button
            type="reset"
            disabled={!typedName}>Clear</button
        >
    </form>
</Story>

<Story
    name="Recorded on paper"
    asChild
>
    <SignaturePad
        label="Receipt"
        outcome="on-paper"
        outcomeLabel="Signed on paper"
    />
</Story>
