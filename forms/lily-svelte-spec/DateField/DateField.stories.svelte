<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DateField from "./DateField.svelte";

    const { Story } = defineMeta({
        title: "Headless/DateField",
        component: DateField,
    });
</script>

<script lang="ts">
    const hintId = $props.id();
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        label: "Date of birth",
        dayLabel: "Day",
        monthLabel: "Month",
        yearLabel: "Year",
        order: "dmy",
    }}
/>

<Story
    name="Start month"
    asChild
    play={async ({ canvas, userEvent }) => {
        const month = canvas.getByRole("textbox", { name: "Month" });
        const year = canvas.getByRole("textbox", { name: "Year" });
        await expect(canvas.getAllByRole("textbox")).toHaveLength(2);
        await userEvent.clear(month);
        await userEvent.type(month, "9");
        await expect(month).toHaveFocus();
        await expect(month).toHaveValue("9");
        await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
        await waitFor(() => expect(month).toHaveValue("03"));
        await expect(year).toHaveValue("2019");
    }}
>
    <form>
        <DateField
            label="Start month"
            monthLabel="Month"
            yearLabel="Year"
            order="dmy"
            precision="month"
            value="2019-03"
            name="start"
        /><button type="reset">Reset</button>
    </form>
</Story>

<Story
    name="Year with extra instructions"
    asChild
    play={async ({ canvas }) => {
        const group = canvas.getByRole("group", { name: "Start year" });
        await expect(group).toHaveAccessibleDescription(
            "Use four digits. Enter a year. Check your confirmation email.",
        );
        await expect(canvas.getByRole("textbox", { name: "Year" })).toHaveAttribute(
            "aria-invalid",
            "true",
        );
    }}
>
    <div>
        <p id={hintId}>Check your confirmation email.</p>
        <DateField
            label="Start year"
            yearLabel="Year"
            precision="year"
            description="Use four digits."
            error="Enter a year."
            aria-describedby={hintId}
        />
    </div>
</Story>
