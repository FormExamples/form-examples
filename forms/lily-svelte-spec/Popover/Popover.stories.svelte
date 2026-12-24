<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Popover from "./Popover.svelte";

    const { Story } = defineMeta({
        title: "Headless/Popover",
        component: Popover,
    });
</script>

<script lang="ts">
    const id = $props.id();
    let open = $state(false);
    let lastToggle = $state("");
    let trigger: HTMLButtonElement;
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const trigger = canvas.getByRole("button", { name: "Delivery details" });
        await userEvent.click(trigger);
        const dialog = canvas.getByRole("dialog", { name: "Delivery details" });
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        if (typeof dialog.hidePopover === "function") {
            await expect(dialog).toHaveAttribute("popover", "auto");
            dialog.hidePopover();
            await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
            await expect(canvas.getByRole("status")).toHaveTextContent("Closed");
            await userEvent.click(trigger);
        }
        await userEvent.click(canvas.getByRole("button", { name: "Close" }));
        await expect(trigger).toHaveFocus();
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }}
>
    <button
        type="button"
        bind:this={trigger}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
        onclick={() => (open = !open)}>Delivery details</button
    >
    <Popover
        {id}
        label="Delivery details"
        aria-label=""
        bind:open
        ontoggle={() => (lastToggle = open ? "Opened" : "Closed")}
    >
        <p>Orders arrive in two working days.</p>
        <button
            type="button"
            onclick={() => {
                open = false;
                trigger.focus();
            }}>Close</button
        >
    </Popover>
    <output>{lastToggle}</output>
</Story>
