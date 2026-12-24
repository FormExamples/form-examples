<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Avatar from "./Avatar.svelte";
    import AvatarText from "../AvatarText/AvatarText.svelte";
    const { Story } = defineMeta({ title: "Headless/Avatar", component: Avatar });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const avatar = canvas.getByRole("img", { name: "Sam Lee" });
        await expect(avatar).toHaveTextContent("SL");
        await expect(canvas.getByText("SL")).toHaveAttribute("aria-hidden", "true");
    }}
>
    <Avatar alt="Sam Lee"><AvatarText>SL</AvatarText></Avatar>
</Story>
