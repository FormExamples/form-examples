<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.svelte";

    const { Story } = defineMeta({
        title: "Headless/PasswordInputOrTextInputDiv",
        component: PasswordInputOrTextInputDiv,
    });
</script>

<script lang="ts">
    const hint = $props.id();
    let password = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Password");
        await expect(field).toHaveAccessibleDescription("Enter your current password.");
        const toggle = canvas.getByRole("button", { name: "Show password" });
        await userEvent.type(field, "sample");
        await userEvent.click(toggle);
        await expect(field).toHaveAttribute("type", "text");
        await expect(toggle).toHaveAttribute("aria-pressed", "true");
        await userEvent.keyboard(" ");
        await expect(field).toHaveAttribute("type", "password");
        await expect(field).toHaveValue("sample");
        await userEvent.click(toggle);
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(field).toHaveAttribute("type", "password"));
        await expect(toggle).toHaveAttribute("aria-pressed", "false");
        await expect(field).toHaveValue("");
        await expect(canvas.getByRole("status")).toHaveTextContent("Empty");
    }}
>
    <form>
        <p id={hint}>Enter your current password.</p>
        <PasswordInputOrTextInputDiv
            aria-describedby={hint}
            aria-label="Password"
            toggleLabel="Show password"
            bind:value={password}
        />
        <p role="status">{password ? "Entered" : "Empty"}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByLabelText("Password")).toBeDisabled();
        await expect(canvas.getByRole("button")).toBeDisabled();
    }}
>
    <PasswordInputOrTextInputDiv
        label="Password"
        toggleLabel="Show password"
        disabled
    />
</Story>

<Story
    name="WithoutToggle"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
        await expect(canvas.getByLabelText("Password")).toHaveAttribute("type", "password");
    }}
>
    <PasswordInputOrTextInputDiv
        label="Password"
        toggleLabel="Show password"
        showToggle={false}
    />
</Story>
