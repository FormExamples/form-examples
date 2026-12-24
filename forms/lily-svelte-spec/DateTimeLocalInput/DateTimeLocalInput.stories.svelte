<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DateTimeLocalInput from "./DateTimeLocalInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/DateTimeLocalInput",
        component: DateTimeLocalInput,
    });
</script>

<script lang="ts">
    let value = $state("2027-05-03T12:30");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const field = canvas.getByLabelText("Departure");
        await expect(field).toHaveAccessibleName("Departure");
        await userEvent.click(canvas.getByRole("button", { name: "Use 2027-05-04T13:00" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("2027-05-04T13:00");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("2027-05-03T12:30"),
        );
        await expect(field).toHaveValue("2027-05-03T12:30");
    }}
>
    <form>
        <label
            >Departure<DateTimeLocalInput
                bind:value
                name="setting"
            /></label
        >
        <p role="status">{value}</p>
        <button
            type="button"
            onclick={() => (value = "2027-05-04T13:00")}>Use 2027-05-04T13:00</button
        >
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Disabled"
    args={{ label: "Departure", disabled: true, value: "2027-05-03T12:30" }}
/>
