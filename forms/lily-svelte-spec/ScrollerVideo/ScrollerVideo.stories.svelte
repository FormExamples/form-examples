<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ScrollerVideo from "./ScrollerVideo.svelte";
    const { Story } = defineMeta({ title: "Headless/ScrollerVideo", component: ScrollerVideo });
</script>

<script lang="ts">
    let progress = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const timeline = canvas.getByRole("group", { name: "Animation timeline" });
        await expect(canvas.getByRole("img")).toHaveAccessibleName(
            "A rabbit wakes up and steps out into a meadow.",
        );
        await expect(timeline.querySelector("video")).toHaveProperty("muted", true);
        await expect(timeline.querySelector("video")).toHaveProperty("playsInline", true);
        await expect(canvas.getByRole("progressbar")).toHaveAttribute("max", "1");
    }}
>
    <ScrollerVideo
        label="Animation timeline"
        src="https://upload.wikimedia.org/wikipedia/commons/transcoded/8/8a/Big_Buck_Bunny_alt.webm/Big_Buck_Bunny_alt.webm.360p.webm"
        alt="A rabbit wakes up and steps out into a meadow."
        onProgressChange={(value) => (progress = value)}
    >
        <section>The rabbit wakes up.</section>
        <section>The rabbit explores the meadow.</section>
    </ScrollerVideo>
    <progress
        max="1"
        value={progress}
        aria-label="Scene progress"
    ></progress>
</Story>
