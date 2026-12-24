<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ChatComposer from "./ChatComposer.svelte";
    const { Story } = defineMeta({
        title: "Headless/ChatComposer",
        component: ChatComposer,
    });
</script>

<script lang="ts">
    let replying = $state(false);
    let sent = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const message = canvas.getByRole("textbox", { name: "Message" });
        await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
        await userEvent.type(message, "Hello{Shift>}{Enter}{/Shift}there{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent(/^$/);
        await userEvent.click(canvas.getByRole("checkbox"));
        message.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Hello there");
        await expect(message).toHaveValue("Hello\nthere");
        await userEvent.click(canvas.getByRole("button", { name: "Stop" }));
        await expect(canvas.getByRole("button", { name: "Send" })).toBeEnabled();
    }}
>
    <ChatComposer
        label="Message"
        sendLabel="Send"
        stopLabel="Stop"
        busy={replying}
        onSend={(text) => {
            sent = text;
            replying = true;
        }}
        onStop={() => (replying = false)}
    >
        <label
            ><input
                type="checkbox"
                required
            /> Include my name</label
        >
    </ChatComposer>
    <p role="status">{sent}</p>
</Story>

<Story
    name="Disabled"
    args={{ label: "Message", sendLabel: "Send", stopLabel: "Stop", disabled: true }}
/>
