<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RailLink from "./RailLink.svelte";
    import RailNav from "../RailNav/RailNav.svelte";
    const { Story } = defineMeta({ title: "Headless/RailLink", component: RailLink });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const current = canvas.getByRole("link", { name: "Reports" });
        const next = canvas.getByRole("link", { name: "Projects" });
        await expect(current).toHaveAttribute("aria-current", "page");
        await expect(next).not.toHaveAttribute("aria-current");
        current.focus();
        await userEvent.tab();
        await expect(next).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(next).toHaveFocus();
        await expect(next).toHaveAttribute("href", "#projects");
    }}
>
    <RailNav
        label="Workspace"
        expanded={false}
        collapsible={false}
    >
        <ul>
            <li>
                <RailLink
                    href="#reports"
                    label="Reports"
                    initials="Re"
                    current
                />
            </li>
            <li>
                <RailLink
                    href="#projects"
                    label="Projects"
                    initials="Pr"
                />
            </li>
        </ul>
    </RailNav>
</Story>
