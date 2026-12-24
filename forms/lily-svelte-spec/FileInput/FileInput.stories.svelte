<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import FileInput from "./FileInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/FileInput",
        component: FileInput,
    });
</script>

<script lang="ts">
    let names = $state<string[]>([]);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "File Input" }}
/>

<Story
    name="Choose documents"
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByLabelText("Documents");
        await expect(input).toHaveAttribute("type", "file");
        await expect(input).not.toHaveAttribute("aria-label");
        await userEvent.upload(input, [
            new File(["1"], "plan.pdf", { type: "application/pdf" }),
            new File(["2"], "map.pdf", { type: "application/pdf" }),
        ]);
        await expect(canvas.getByRole("status")).toHaveTextContent("plan.pdf, map.pdf");
    }}
>
    <label
        >Documents<FileInput
            name="documents"
            multiple
            accept=".pdf"
            onchange={(event) =>
                (names = Array.from(event.currentTarget.files ?? [], (file) => file.name))}
        /></label
    >
    <p role="status">{names.join(", ")}</p>
</Story>
