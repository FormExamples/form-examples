<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DownloadButton from "./DownloadButton.svelte";

    const { Story } = defineMeta({
        title: "Headless/DownloadButton",
        component: DownloadButton,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        href: "/files/brochure.pdf",
        label: "Download brochure",
        fileSize: "2.4 MB",
        fileFormat: "PDF",
        download: true,
    }}
/>

<Story
    name="Download options"
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getByRole("link", { name: "Download brochure" })).toHaveAttribute(
            "download",
            "",
        );
        await expect(canvas.getByRole("link", { name: "Save a copy" })).toHaveAttribute(
            "download",
            "guide.pdf",
        );
        await expect(canvas.getByRole("link", { name: "Read online" })).not.toHaveAttribute(
            "download",
        );
    }}
>
    <DownloadButton
        href="/files/brochure.pdf"
        label="Download brochure"
        download
    />
    <DownloadButton
        href="/files/brochure.pdf"
        label="Save a copy"
        download="guide.pdf"
    />
    <DownloadButton
        href="/files/brochure.pdf"
        label="Read online"
        download={false}
    />
</Story>
