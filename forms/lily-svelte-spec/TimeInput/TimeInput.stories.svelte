<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TimeInput from "./TimeInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/TimeInput",
        component: TimeInput,
    });
</script>

<script lang="ts">
    let value = $state("09:30");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Opening time");
        await expect(field).toHaveAccessibleName("Opening time");
        await userEvent.click(canvas.getByRole("button", { name: "Use 10:00" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("10:00");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("09:30"));
        await expect(field).toHaveValue("09:30");
    }}
>
    <form>
        <label
            >Opening time<TimeInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "10:00")}>Use 10:00</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Opening time", disabled: true, value: "09:30" }}
/>
