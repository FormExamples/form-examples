<script
    module
    lang="ts"
>
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import { expect } from "storybook/test";
    import Dial from "./Dial.svelte";

    const { Story } = defineMeta({
        title: "Headless/Dial",
        component: Dial,
    });
</script>

<script lang="ts">
    let lastKey = $state("");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Dial" }}
/>

<Story
    name="Playback speed"
    asChild
    play={async ({ canvas, userEvent }) => {
        const dial = canvas.getByRole("slider", { name: "Playback speed" });
        dial.focus();
        await expect(dial).toHaveAttribute("aria-valuemin", "0.5");
        await expect(dial).toHaveAttribute("aria-valuemax", "2");
        await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
        await expect(dial).toHaveAttribute("aria-valuenow", "1.4");
        await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
        await expect(dial).toHaveAttribute("aria-valuenow", "0.5");
        await userEvent.keyboard("{End}");
        await expect(dial).toHaveAttribute("aria-valuenow", "2");
        await userEvent.keyboard("{Home}");
        await expect(dial).toHaveAttribute("aria-valuenow", "0.5");
    }}
>
    <Dial
        label="Playback speed"
        value={1.1}
        min={0.5}
        max={2}
        step={0.1}
    />
</Story>

<Story
    name="Custom key handling"
    asChild
    play={async ({ canvas, userEvent }) => {
        const dial = canvas.getByRole("slider", { name: "Level" });
        dial.focus();
        await userEvent.keyboard("{ArrowUp}{End}");
        await expect(dial).toHaveAttribute("aria-valuenow", "6");
        await expect(canvas.getByRole("status")).toHaveTextContent("End");
    }}
>
    <div>
        <Dial
            label="Level"
            min={0}
            max={10}
            value={5}
            onkeydown={(event) => {
                lastKey = event.key;
                if (event.key === "End") event.preventDefault();
            }}
        />
        <output>{lastKey}</output>
    </div>
</Story>
<Story
    name="Disabled"
    asChild
    play={async ({ canvas }) => {
        const dial = canvas.getByRole("slider", { name: "Level" });
        await expect(dial).toHaveAttribute("aria-disabled", "true");
        await expect(dial).toHaveAttribute("tabindex", "-1");
    }}
>
    <Dial
        label="Level"
        value={5}
        disabled
    />
</Story>
