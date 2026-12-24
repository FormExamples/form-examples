<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarDayTable from "./CalendarDayTable.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarDayTable",
        component: CalendarDayTable,
    });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const start = canvas.getByText("Planning");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Design review")).toHaveFocus();
        await userEvent.keyboard("{Home}");
        await expect(canvas.getByText("10:00")).toHaveFocus();
    }}
>
    <CalendarDayTable label="Monday 6 January 2025">
        <thead>
            <tr>
                <th scope="col">Time</th>
                <th scope="col">Activity</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>09:00</td>
                <td>Planning</td>
            </tr>
            <tr>
                <td>10:00</td>
                <td>Design review</td>
            </tr>
            <tr>
                <td>11:00</td>
                <td>Break</td>
            </tr>
        </tbody>
    </CalendarDayTable>
</Story>
