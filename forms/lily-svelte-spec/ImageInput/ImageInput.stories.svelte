<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ImageInput from "./ImageInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/ImageInput",
        component: ImageInput,
    });
</script>

<script lang="ts">
    let ready = $state(false);
    const src =
        "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="28"><text x="8" y="19">Send</text></svg>',
        );
    let saved = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("button", { name: "Send" });
        await expect(control).toHaveAttribute("aria-disabled", "true");

        await userEvent.click(canvas.getByRole("checkbox", { name: "Ready to send" }));
        await expect(control).toHaveAttribute("aria-disabled", "false");
        control.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={ready}
            /> Ready to send</label
        >
        <form
            onsubmit={(event) => {
                event.preventDefault();
                saved = true;
            }}
        >
            <ImageInput
                {src}
                alt="Send"
                aria-disabled={!ready}
            />
        </form>
        <output>{saved ? "Saved" : ""}</output>
    </div>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
    }}
>
    <ImageInput
        {src}
        alt="Send"
        disabled
    />
</Story>
