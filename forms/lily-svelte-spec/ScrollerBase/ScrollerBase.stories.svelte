<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ScrollerBase from "./ScrollerBase.svelte";
    const { Story } = defineMeta({ title: "Headless/ScrollerBase", component: ScrollerBase });
</script>

<script lang="ts">
    let intro = $state(true);
    let active = $state(0);
    let progress = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const route = canvas.getByRole("group", { name: "Walking route" });
        await expect(route.children).toHaveLength(3);
        const toggle = canvas.getByRole("checkbox");
        await userEvent.click(toggle);
        await expect(route.children).toHaveLength(2);
        await expect(route.firstElementChild).toHaveTextContent("Cross the footbridge");
        await userEvent.click(toggle);
        await expect(route.children).toHaveLength(3);
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={intro}
        /> Include introduction</label
    >
    <ScrollerBase
        label="Walking route"
        onIndexChange={(index) => (active = index)}
        onProgressChange={(value) => (progress = value)}
    >
        {#if intro}<section>Start at the station</section>{/if}
        <section>Cross the footbridge</section>
        <section>Follow the canal</section>
    </ScrollerBase>
    <p>Step {active + 1}</p>
    <progress
        max="1"
        value={progress}
        aria-label="Route progress"
    ></progress>
</Story>
