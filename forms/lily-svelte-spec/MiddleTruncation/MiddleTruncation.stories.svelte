<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import MiddleTruncation from "./MiddleTruncation.svelte";
    const { Story } = defineMeta({
        title: "Headless/MiddleTruncation",
        component: MiddleTruncation,
    });
</script>

<script lang="ts">
    let archive = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const full = canvas.getByText("quarterly-report-final-version-3.pdf", {
            selector: ".middle-truncation-full",
        });
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(full).toHaveTextContent("quarterly-report-final-version-3.zip");
        await expect(full).not.toHaveAttribute("aria-hidden");
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={archive}
        /> Show archived file</label
    >
    <MiddleTruncation
        text={archive
            ? "quarterly-report-final-version-3.zip"
            : "quarterly-report-final-version-3.pdf"}
        ellipsis="…"
        strategy="min-end"
        end={4}
    />
</Story>
