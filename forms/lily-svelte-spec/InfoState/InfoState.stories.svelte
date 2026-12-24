<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import InfoState from "./InfoState.svelte";
    const { Story } = defineMeta({ title: "Headless/InfoState", component: InfoState });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const status = canvas.getByRole("status", { name: "No matching projects" });
        await expect(status).toHaveTextContent("Try searching by project number.");
    }}
>
    <InfoState
        level="empty"
        title="No matching projects"
        description="Try searching by project number."
    />
</Story>
