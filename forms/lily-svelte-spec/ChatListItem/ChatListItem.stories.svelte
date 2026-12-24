<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ChatList from "../ChatList/ChatList.svelte";
    import ChatListItem from "./ChatListItem.svelte";
    const { Story } = defineMeta({ title: "Headless/ChatListItem", component: ChatListItem });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const list = canvas.getByRole("list", { name: "Delivery conversation" });
        await expect(list.tagName).toBe("OL");
        const items = canvas.getAllByRole("listitem");
        await expect(items[0]).not.toHaveAttribute("aria-current");
        await expect(items[1]).toHaveAttribute("aria-current", "true");
    }}
>
    <ChatList label="Delivery conversation"
        ><ChatListItem>Sam asked when the parcel will arrive.</ChatListItem><ChatListItem current
            >Jo confirmed delivery on Friday.</ChatListItem
        ></ChatList
    >
</Story>
