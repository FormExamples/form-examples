<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import VideoPlayer from "./VideoPlayer.svelte";
    const { Story } = defineMeta({ title: "Headless/VideoPlayer", component: VideoPlayer });
</script>

<script lang="ts">
    let autoplay = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const figure = canvas.getByRole("figure", { name: "Animation preview" });
        const video = figure.querySelector("video");
        await userEvent.click(canvas.getByRole("checkbox"));
        await expect(video).toHaveAttribute("controls");
        await expect(video).not.toHaveAttribute("autoplay");
        await expect(figure).toHaveTextContent("Big Buck Bunny preview");
        await userEvent.click(canvas.getByRole("checkbox"));
    }}
>
    <label
        ><input
            type="checkbox"
            bind:checked={autoplay}
        /> Play when half visible</label
    >
    <VideoPlayer
        src="https://upload.wikimedia.org/wikipedia/commons/transcoded/8/8a/Big_Buck_Bunny_alt.webm/Big_Buck_Bunny_alt.webm.360p.webm"
        label="Animation preview"
        {autoplay}
        muted
    >
        {#snippet caption()}Big Buck Bunny preview{/snippet}
    </VideoPlayer>
</Story>
