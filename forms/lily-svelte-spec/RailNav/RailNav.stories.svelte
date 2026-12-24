<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import RailNav from "./RailNav.svelte";
    import RailLink from "../RailLink/RailLink.svelte";
    const { Story } = defineMeta({ title: "Headless/RailNav", component: RailNav });
</script>

<script lang="ts">
    let expanded = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const rail = canvas.getByRole("navigation", { name: "Workspace" });
        const toggle = canvas.getByRole("button", { name: "Collapse navigation" });
        toggle.focus();
        await userEvent.keyboard("{Enter}");
        await expect(rail).toHaveAttribute("data-state", "compact");
        await expect(toggle).toHaveAccessibleName("Expand navigation");
        await expect(toggle).toHaveFocus();
        await expect(canvas.getByRole("link", { name: "Reports" })).toHaveAttribute(
            "aria-current",
            "page",
        );
        await userEvent.keyboard(" ");
        await expect(toggle).toHaveFocus();
        await expect(rail).toHaveAttribute("data-state", "expanded");
    }}
>
    <RailNav
        label="Workspace"
        bind:expanded
        expandLabel="Expand navigation"
        collapseLabel="Collapse navigation"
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
