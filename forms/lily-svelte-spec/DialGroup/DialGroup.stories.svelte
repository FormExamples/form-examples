<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DialGroup from "./DialGroup.svelte";
    import Dial from "../Dial/Dial.svelte";
    const { Story } = defineMeta({ title: "Headless/DialGroup", component: DialGroup });
</script>

<script lang="ts">
    let volume = $state(30);
    let balance = $state(0);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const volume = canvas.getByRole("slider", { name: "Volume" });
        volume.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(volume).toHaveAttribute("aria-valuenow", "35");
        await userEvent.tab();
        const balance = canvas.getByRole("slider", { name: "Balance" });
        await expect(balance).toHaveFocus();
        await expect(balance).toHaveAttribute("aria-valuenow", "0");
    }}
>
    <DialGroup label="Audio settings"
        ><span>Volume {volume}</span><Dial
            label="Volume"
            bind:value={volume}
            step={5}
        /><span>Balance {balance}</span><Dial
            label="Balance"
            min={-10}
            max={10}
            bind:value={balance}
        /></DialGroup
    >
</Story>
