<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import Loading from "./Loading.svelte";
    const { Story } = defineMeta({ title: "Headless/Loading", component: Loading });
</script>

<script lang="ts">
    let pending = $state(true);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const status = canvas.getByRole("status");
        await expect(status).toHaveAttribute("aria-live", "polite");
        await expect(status).toHaveTextContent("Loading projects");
        await userEvent.click(canvas.getByRole("button", { name: "Finish loading" }));
        await expect(status).toHaveTextContent("Projects loaded");
    }}
>
    <Loading atomic>{pending ? "Loading projects" : "Projects loaded"}</Loading><button
        type="button"
        onclick={() => (pending = false)}
        disabled={!pending}>Finish loading</button
    >
</Story>
