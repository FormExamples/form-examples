<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import AvatarGroup from "./AvatarGroup.svelte";
    import Avatar from "../Avatar/Avatar.svelte";
    import AvatarText from "../AvatarText/AvatarText.svelte";
    const { Story } = defineMeta({ title: "Headless/AvatarGroup", component: AvatarGroup });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Reviewers" });
        await expect(group).toContainElement(canvas.getByRole("img", { name: "Avery Brown" }));
        await expect(canvas.getAllByRole("img")).toHaveLength(2);
        await expect(group.lastElementChild).toHaveTextContent("and 2 more");
    }}
>
    <AvatarGroup
        label="Reviewers"
        overflowLabel="and 2 more"
    >
        <Avatar alt="Avery Brown"><AvatarText>AB</AvatarText></Avatar>
        <Avatar alt="Sam Lee"><AvatarText>SL</AvatarText></Avatar>
    </AvatarGroup>
</Story>
