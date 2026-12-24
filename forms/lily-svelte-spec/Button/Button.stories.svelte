<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ActionLink from "../ActionLink/ActionLink.svelte";
    import Expander from "../Expander/Expander.svelte";
    import IconButton from "../IconButton/IconButton.svelte";
    import Button from "./Button.svelte";

    const { Story } = defineMeta({
        title: "Headless/Button",
        component: Button,
    });
</script>

<script lang="ts">
    // The "Actions and focus" story (tasks.md P96-T23): the same composition as
    // browser-tests/ActionsAndFocusFixture.svelte. The pending action's request fails the first time and succeeds the
    // next, so the story shows focus kept through a failure and its retry.
    let busy = $state(false);
    let locked = $state(true);
    let submissions = $state(0);
    let presses = $state(0);
    let outcome = $state("");
    let attempts = 0;
    async function publish() {
        busy = true;
        outcome = "";
        try {
            await new Promise<void>((resolve, reject) =>
                setTimeout(
                    () => (attempts++ === 0 ? reject(new Error("offline")) : resolve()),
                    1500,
                ),
            );
            outcome = "Published.";
        } catch {
            outcome = "Publishing failed. Try again.";
        } finally {
            busy = false;
        }
    }
</script>

{#snippet plus()}
    <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"><path d="M8 3v10M3 8h10" /></svg
    >
{/snippet}

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Button" }}
>
    <span>Click me</span>
</Story>

<!-- The three ranks every reference theme draws (tasks.md P96-T71): one primary action, the rest secondary, and a
     warning for an action that destroys something. -->
<Story
    name="Ranked actions"
    asChild
>
    <Button>Save changes</Button>
    <Button data-variant="secondary">Cancel</Button>
    <Button data-variant="warning">Delete record</Button>
</Story>

<Story
    name="Actions and focus"
    asChild
>
    <section aria-label="Standard actions">
        <Button>Save draft</Button>
        <Button>{@render plus()} Add item</Button>
        <IconButton label="Add item">{@render plus()}</IconButton>
        <ActionLink href="#new-roadmap">{@render plus()} Create a roadmap</ActionLink>
    </section>
    <section
        aria-label="Compact actions"
        style="--lily-button-min-height: 2rem; --lily-button-padding-block: 0.25rem; --lily-button-padding-inline: 0.75rem"
    >
        <Button>Save draft</Button>
        <Button>{@render plus()} Add item</Button>
    </section>
    <Expander
        label="What happens to my changes when somebody else is editing the same roadmap?"
        region={false}
    >
        <p>The later change is kept and the earlier one is shown beside it.</p>
    </Expander>
    <Button
        disabled={busy}
        disabledFocusable
        aria-busy={busy ? "true" : undefined}
        onclick={publish}>Publish</Button
    >
    <p role="status">{outcome}</p>
</Story>

<Story
    name="Focusable while unavailable"
    asChild
    play={async ({ canvas, userEvent }) => {
        const send = canvas.getByRole("button", { name: "Send" });
        const status = canvas.getByRole("status");
        await expect(send).toHaveAttribute("aria-disabled", "true");
        send.focus();
        await userEvent.keyboard("{Enter}[Space]");
        await expect(send).toHaveFocus();
        await expect(status).toHaveTextContent("0 presses · 0 submissions");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Pause sending" }));
        await expect(send).not.toHaveAttribute("aria-disabled");
        await userEvent.click(canvas.getByText("Send"));
        await expect(status).toHaveTextContent("1 press · 1 submission");
    }}
>
    <form
        onsubmit={(event) => {
            event.preventDefault();
            submissions++;
        }}
    >
        <Button
            type="submit"
            disabled={locked}
            disabledFocusable
            onclickcapture={() => presses++}><span>Send</span></Button
        >
        <label
            ><input
                type="checkbox"
                bind:checked={locked}
            />Pause sending</label
        >
        <p role="status">
            {presses}
            {presses === 1 ? "press" : "presses"} · {submissions}
            {submissions === 1 ? "submission" : "submissions"}
        </p>
    </form>
</Story>
