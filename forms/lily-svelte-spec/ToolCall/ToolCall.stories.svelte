<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ToolCall from "./ToolCall.svelte";
    import ToolCallName from "../ToolCallName/ToolCallName.svelte";
    import ToolCallStatus from "../ToolCallStatus/ToolCallStatus.svelte";
    import ToolCallOutput from "../ToolCallOutput/ToolCallOutput.svelte";
    const { Story } = defineMeta({ title: "Headless/ToolCall", component: ToolCall });
</script>

<script lang="ts">
    let running = $state(true);
    const status = $derived(running ? "running" : "done");
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const name = canvas.getByText("Catalogue search");
        const root = name.closest("details");
        await userEvent.click(name);
        await expect(root).toHaveAttribute("open");
        await userEvent.click(canvas.getByRole("button", { name: "Complete search" }));
        await expect(root).toHaveAttribute("data-status", "done");
        await expect(root).not.toHaveAttribute("aria-busy");
        await expect(canvas.getByRole("group", { name: "Results" })).toHaveTextContent(
            "Three titles found",
        );
    }}
>
    <ToolCall {status}>
        {#snippet summary()}<ToolCallName>Catalogue search</ToolCallName>
            <ToolCallStatus {status}>{running ? "Searching" : "Complete"}</ToolCallStatus>{/snippet}
        <ToolCallOutput label="Results"
            >{running ? "Waiting for results" : "Three titles found"}</ToolCallOutput
        >
    </ToolCall>
    <button
        type="button"
        onclick={() => (running = false)}>Complete search</button
    >
</Story>
