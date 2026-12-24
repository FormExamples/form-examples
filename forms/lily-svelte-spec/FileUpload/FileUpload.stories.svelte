<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect, waitFor } from "storybook/test";
    import FileUpload from "./FileUpload.svelte";

    const { Story } = defineMeta({
        title: "Headless/FileUpload",
        component: FileUpload,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const button = canvas.getByRole("button", { name: "Choose documents" });
        const input = button.parentElement?.querySelector("input");
        if (!input) throw new Error("Missing file input");
        await userEvent.upload(input, [new File(["A"], "a.txt"), new File(["B"], "b.txt")]);
        await expect(canvas.getByText("2 files selected")).toHaveAttribute("data-file-count", "2");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.queryByText("2 files selected")).toBeNull());
    }}
>
    <form>
        <FileUpload
            label="Choose documents"
            dropZone
            multiple
            selectedLabel={(count) => (count === 1 ? "1 file selected" : `${count} files selected`)}
        />
        <button type="reset">Reset</button>
    </form>
</Story>
