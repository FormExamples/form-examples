<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import TabBarButton from "../TabBarButton/TabBarButton.svelte";
    import TabPanel from "../TabPanel/TabPanel.svelte";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TabBar from "./TabBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/TabBar",
        component: TabBar,
    });
</script>

<script lang="ts">
    let available = $state(true);
    const id = $props.id();
    let current = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByRole("tab", { name: "Profile" });
        const second = canvas.getByRole("tab", { name: "Security" });
        const last = canvas.getByRole("tab", { name: "Notifications" });
        await expect(first).toHaveAttribute("tabindex", "0");
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(second).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(first).toHaveFocus();
        const toggle = canvas.getByRole("checkbox", { name: "Include Profile" });
        await userEvent.click(toggle);
        await waitFor(() => expect(second).toHaveAttribute("tabindex", "0"));
        await expect(last).toHaveAttribute("tabindex", "-1");
        await expect(toggle).toHaveFocus();
        await expect(first).toBeDisabled();
        await expect(first).toHaveAttribute("aria-selected", "true");
        await expect(second).toHaveAttribute("aria-selected", "false");
        second.focus();
        await userEvent.keyboard("{Enter}");
        await expect(canvas.getByRole("tabpanel", { name: "Security" })).toBeVisible();
    }}
>
    <div>
        <label
            ><input
                type="checkbox"
                bind:checked={available}
            /> Include Profile</label
        >
        <TabBar label="Account">
            <TabBarButton
                controls={id + "-0"}
                selected={current === 0}
                onclick={() => (current = 0)}
                disabled={!available}>Profile</TabBarButton
            >
            <TabBarButton
                controls={id + "-1"}
                selected={current === 1}
                onclick={() => (current = 1)}>Security</TabBarButton
            >
            <TabBarButton
                controls={id + "-2"}
                selected={current === 2}
                onclick={() => (current = 2)}>Notifications</TabBarButton
            >
        </TabBar>
        <TabPanel
            id={id + "-0"}
            selected={current === 0}
            label="Profile">Profile settings</TabPanel
        >
        <TabPanel
            id={id + "-1"}
            selected={current === 1}
            label="Security">Security settings</TabPanel
        >
        <TabPanel
            id={id + "-2"}
            selected={current === 2}
            label="Notifications">Notifications settings</TabPanel
        >
    </div>
</Story>
