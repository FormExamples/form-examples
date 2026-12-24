<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import TimerButton from "./TimerButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/TimerButton",
        component: TimerButton,
    });
</script>

<script lang="ts">
    let paused = $state(true);
    let count = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await userEvent.click(button);
        await userEvent.keyboard("{Enter}");
        await expect(button).toHaveAttribute("data-remaining-seconds", "0");
        await expect(canvas.getByRole("status")).toHaveTextContent("Activations 1");
    }}
>
    <TimerButton
        label="Continue"
        duration={30}
        onclick={() => count++}>Continue</TimerButton
    >
    <output>Activations {count}</output>
</Story>

<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "30");
    }}
>
    <TimerButton
        label="Continue"
        duration={30}
        disabled>Continue</TimerButton
    >
</Story>

<Story
    name="Wait for readiness"
    asChild
    play={async ({ canvas, userEvent }) => {
        const next = canvas.getByRole("button", { name: "Continue" });
        await expect(next).toHaveAttribute("aria-disabled", "true");
        await expect(canvas.getByRole("status")).toHaveTextContent("Activations 0");
        await userEvent.click(canvas.getByRole("checkbox", { name: "Pause" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("Activations 1"));
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={paused}
            /> Pause</label
        >
        <TimerButton
            label="Continue"
            duration={0}
            aria-disabled={paused}
            onclick={() => count++}><span>Continue</span></TimerButton
        >
        <output>Activations {count}</output>
    </div>
</Story>

<Story
    name="Inactive section"
    asChild
    play={async ({ canvas }) => {
        const button = canvas.getByRole("button", { name: "Continue" });
        await expect(button).toBeDisabled();
        await expect(button).toHaveAttribute("data-remaining-seconds", "2");
    }}
>
    <fieldset disabled>
        <legend>Paused</legend><TimerButton
            label="Continue"
            duration={2}>Continue</TimerButton
        >
    </fieldset>
</Story>
