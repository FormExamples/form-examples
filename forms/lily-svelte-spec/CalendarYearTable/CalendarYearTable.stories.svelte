<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarYearTable from "./CalendarYearTable.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarYearTable",
        component: CalendarYearTable,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const start = canvas.getByText("January");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("April")).toHaveFocus();
        await userEvent.keyboard("{Control>}{End}{/Control}");
        await expect(canvas.getByText("December")).toHaveFocus();
    }}
>
    <CalendarYearTable label="2025">
        <tbody>
            <tr>
                <td>January</td>
                <td>February</td>
                <td>March</td>
            </tr>
            <tr>
                <td>April</td>
                <td>May</td>
                <td>June</td>
            </tr>
            <tr>
                <td>July</td>
                <td>August</td>
                <td>September</td>
            </tr>
            <tr>
                <td>October</td>
                <td>November</td>
                <td>December</td>
            </tr>
        </tbody>
    </CalendarYearTable>
</Story>
