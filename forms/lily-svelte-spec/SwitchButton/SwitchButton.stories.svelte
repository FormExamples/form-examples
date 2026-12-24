<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SwitchButton from "./SwitchButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/SwitchButton",
        component: SwitchButton,
    });
</script>

<script lang="ts">
    let confirmed = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "Preferences" });
        if (!(form instanceof HTMLFormElement)) throw new Error("Missing preferences form");
        const button = canvas.getByRole("switch", { name: "Email updates" });
        await expect(button).toHaveAttribute("type", "button");
        await userEvent.click(button);
        await expect(button).toHaveAttribute("aria-checked", "true");
        await expect(new FormData(form).get("updates")).toBe("on");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(button).toHaveAttribute("aria-checked", "false"));
        await expect(new FormData(form).has("updates")).toBe(false);
    }}
>
    <form aria-label="Preferences">
        <label
            >Email updates <SwitchButton
                label="Email updates"
                name="updates"
            /></label
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Confirm before enabling"
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("switch");
        control.focus();
        await userEvent.keyboard(" ");
        await expect(control).toHaveAttribute("aria-checked", "false");
        await userEvent.click(canvas.getByRole("checkbox"));
        control.focus();
        await userEvent.keyboard(" ");
        await expect(control).toHaveAttribute("aria-checked", "true");
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={confirmed}
        /> Allow updates</label
    >
    <label
        >Send updates <SwitchButton
            label="Send updates"
            onclick={(event) => {
                if (!confirmed) event.preventDefault();
            }}
        /></label
    >
</Story>

<Story
    name="Unavailable but focusable"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("switch", { name: "Mute" });
        control.focus();
        await userEvent.keyboard("{Enter} ");
        await userEvent.click(control);
        await expect(control).toHaveFocus();
        await expect(control).toHaveAttribute("aria-checked", "true");
        const form = control.closest("form");
        if (!form) throw new Error("Missing audio form");
        await expect(new FormData(form).has("mute")).toBe(false);
    }}
>
    <form>
        <SwitchButton
            checked
            name="mute"
            label="Mute"
            aria-disabled="true">Mute</SwitchButton
        >
    </form>
</Story>
