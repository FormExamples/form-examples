<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ScrollBar from "./ScrollBar.svelte";

    const { Story } = defineMeta({
        title: "Headless/ScrollBar",
        component: ScrollBar,
    });
</script>

<script lang="ts">
    const id = $props.id();
    const months = ["January", "February", "March", "April"];
    let month = $state(1);
    let locked = $state(false);
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const bar = canvas.getByRole("scrollbar");
        bar.focus();
        await userEvent.keyboard("{PageDown}");
        await expect(bar).toHaveAttribute("aria-valuenow", "3");
        await expect(canvas.getByRole("status")).toHaveTextContent("April");
        await userEvent.keyboard("{Home}");
        await expect(canvas.getByRole("status")).toHaveTextContent("January");
        await userEvent.click(canvas.getByRole("checkbox"));
        bar.focus();
        await userEvent.keyboard("{End}");
        await expect(bar).toHaveAttribute("aria-valuenow", "0");
    }}
>
    <p
        {id}
        role="status"
    >
        {months[month]}
    </p>
    <ScrollBar
        label="Month"
        controls={id}
        orientation="horizontal"
        max={months.length - 1}
        pageStep={2}
        bind:value={month}
        aria-valuetext={months[month]}
        aria-disabled={locked}
    >
        <span>{month + 1} / {months.length}</span>
    </ScrollBar>
    <label
        ><input
            type="checkbox"
            bind:checked={locked}
        />Lock position</label
    >
</Story>
