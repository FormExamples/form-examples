<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ChatNav from "./ChatNav.svelte";
    const { Story } = defineMeta({ title: "Headless/ChatNav", component: ChatNav });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const nav = canvas.getByRole("navigation", { name: "Conversations" });
        const current = canvas.getByRole("link", { name: "Library hours" });
        await expect(nav).toContainElement(current);
        await expect(current).toHaveAttribute("aria-current", "page");
    }}
>
    <ChatNav label="Conversations">
        <ul>
            <li>
                <a
                    href="/chats/library"
                    aria-current="page">Library hours</a
                >
            </li>
            <li><a href="/chats/reservations">Reservations</a></li>
        </ul>
    </ChatNav>
</Story>
