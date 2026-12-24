<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import SliderButton from "./SliderButton.svelte";
    const { Story } = defineMeta({
        title: "Headless/SliderButton",
        component: SliderButton,
    });
</script>

<script lang="ts">
    let confirmations = $state(0);
    const hint = $props.id();
    function confirm() {
        confirmations++;
    }
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const slider = canvas.getByRole("slider", { name: "Confirm booking" });
        await expect(slider).toHaveAttribute("aria-valuenow", "0");
        await userEvent.click(slider);
        await expect(canvas.getByRole("status")).toHaveTextContent("Confirmed 0");
        slider.focus();
        await userEvent.keyboard("{ArrowUp}");
        await expect(slider).toHaveAttribute("aria-valuenow", "25");
        await userEvent.keyboard("{Escape}");
        await expect(slider).toHaveAttribute("aria-valuenow", "0");
        await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}");
        await expect(slider).toHaveAttribute("aria-valuenow", "0");
        await expect(canvas.getByRole("status")).toHaveTextContent("Confirmed 1");
    }}
>
    <p id={hint}>Drag from the start to the end and release, or press Enter.</p>
    <SliderButton
        label="Confirm booking"
        aria-describedby={hint}
        step={25}
        onconfirm={confirm}
    >
        Confirm booking
    </SliderButton>
    <details>
        <summary>Confirm without dragging</summary>
        <button
            type="button"
            onclick={confirm}>Confirm booking</button
        >
    </details>
    <p role="status">Confirmed {confirmations}</p>
</Story>

<Story
    name="Right to left"
    play={async ({ canvas, userEvent }) => {
        const control = canvas.getByRole("slider");
        control.focus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(control).toHaveAttribute("aria-valuenow", "10");
        await userEvent.keyboard("{ArrowRight}");
        await expect(control).toHaveAttribute("aria-valuenow", "0");
    }}
    asChild
>
    <SliderButton
        dir="rtl"
        lang="ar"
        label="تأكيد الحجز"
        onconfirm={confirm}>تأكيد الحجز</SliderButton
    >
    <p role="status">Confirmed {confirmations}</p>
</Story>
