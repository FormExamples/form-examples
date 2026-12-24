<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import BannerBox from "./BannerBox.svelte";
    const { Story } = defineMeta({ title: "Headless/BannerBox", component: BannerBox });
</script>

<script lang="ts">
    const titleId = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Planned maintenance" });
        await expect(group).toContainElement(
            canvas.getByRole("link", { name: "View the schedule" }),
        );
    }}
>
    <BannerBox aria-labelledby={titleId}
        ><strong id={titleId}>Planned maintenance</strong>
        <p>Editing will be unavailable on Saturday morning.</p>
        <a href="/maintenance">View the schedule</a></BannerBox
    >
</Story>
