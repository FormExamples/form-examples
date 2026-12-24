<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import TimePickerInput from "./TimePickerInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/TimePickerInput",
        component: TimePickerInput,
    });
</script>

<script lang="ts">
    let value = $state("14:15");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Meeting time");
        await expect(field).toHaveAttribute("type", "time");
        await userEvent.click(canvas.getByRole("button", { name: "Use 15:30" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("15:30");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(canvas.getByRole("status")).toHaveTextContent("14:15"));
        await expect(field).toHaveValue("14:15");
    }}
>
    <form>
        <label
            >Meeting time<TimePickerInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "15:30")}>Use 15:30</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Meeting time", disabled: true, value: "14:15" }}
/>
