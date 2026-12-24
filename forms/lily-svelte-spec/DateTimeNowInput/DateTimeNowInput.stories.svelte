<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DateTimeNowInput from "./DateTimeNowInput.svelte";

    const { Story } = defineMeta({
        title: "Headless/DateTimeNowInput",
        component: DateTimeNowInput,
    });
</script>

<script lang="ts">
    let date = $state("2000-01-01");
    let time = $state("12:00");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{ label: "Appointment", dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" }}
/>

<Story
    name="Reset a prefilled form"
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Now" }));
        await expect(canvas.getByRole("group", { name: "Appointment" })).toBeInTheDocument();
        await expect(canvas.getByRole("status")).not.toHaveTextContent("2000-01-01 12:00");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() =>
            expect(canvas.getByRole("status")).toHaveTextContent("2000-01-01 12:00"),
        );
        await expect(canvas.getByLabelText("Date")).toHaveValue("2000-01-01");
        await expect(canvas.getByLabelText("Time")).toHaveValue("12:00");
    }}
>
    <form>
        <DateTimeNowInput
            label="Appointment"
            dateLabel="Date"
            timeLabel="Time"
            nowLabel="Now"
            bind:dateValue={date}
            bind:timeValue={time}
        />
        <p role="status">{date} {time}</p>
        <button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Preserve entered time"
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Now" }));
        await expect(canvas.getByLabelText("Time")).toHaveValue("08:30");
    }}
>
    <DateTimeNowInput
        label="Appointment"
        dateLabel="Date"
        timeLabel="Time"
        nowLabel="Now"
        timeValue="08:30"
        onclickcapture={(event) => event.preventDefault()}
    />
</Story>
