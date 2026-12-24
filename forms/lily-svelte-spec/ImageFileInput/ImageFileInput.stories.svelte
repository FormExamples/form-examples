<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ImageFileInput from "./ImageFileInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/ImageFileInput",
        component: ImageFileInput,
    });
</script>

<script lang="ts">
    let filename = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Image File Input" }}
/>

<Story
    name="Choose a photo"
    asChild
    play={async ({ canvas, userEvent }) => {
        const input = canvas.getByLabelText("Profile photo");
        await expect(input).toHaveAttribute("accept", "image/*");
        await userEvent.upload(input, new File(["image"], "profile.png", { type: "image/png" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("profile.png");
    }}
>
    <label
        >Profile photo<ImageFileInput
            name="photo"
            onchange={(event) => (filename = event.currentTarget.files?.[0]?.name ?? "")}
        /></label
    >
    <p role="status">{filename}</p>
</Story>
