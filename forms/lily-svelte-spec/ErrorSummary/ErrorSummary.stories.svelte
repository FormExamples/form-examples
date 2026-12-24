<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ErrorSummary from "./ErrorSummary.svelte";
    const { Story } = defineMeta({ title: "Headless/ErrorSummary", component: ErrorSummary });
</script>

<script lang="ts">
    import { tick } from "svelte";
    let name = $state("");
    let invalid = $state(false);
    let summary: { focus(): void } | undefined = $state();
    async function submit(event: SubmitEvent) {
        event.preventDefault();
        invalid = !name.trim();
        if (invalid) {
            await tick();
            summary?.focus();
        }
    }
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const submit = canvas.getByRole("button", { name: "Continue" });
        await userEvent.click(submit);
        await waitFor(() =>
            expect(canvas.getByRole("alert", { name: "There is a problem" })).toHaveFocus(),
        );
        await userEvent.tab();
        const link = canvas.getByRole("link", { name: "Enter your name" });
        await expect(link).toHaveFocus();
        const field = canvas.getByRole("textbox", { name: "Full name" });
        await expect(link).toHaveAttribute("href", "#" + field.id);
        await userEvent.type(field, "Alex");
        await userEvent.click(submit);
        await expect(canvas.queryByRole("alert")).toBeNull();
    }}
>
    <form onsubmit={submit}>
        {#if invalid}
            <ErrorSummary
                title="There is a problem"
                bind:this={summary}
            >
                <ul>
                    <li><a href="#full-name">Enter your name</a></li>
                </ul>
            </ErrorSummary>
        {/if}
        <label for="full-name">Full name</label>
        <input
            id="full-name"
            aria-invalid={invalid || undefined}
            bind:value={name}
        />
        <button type="submit">Continue</button>
    </form>
</Story>
