<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarWeekTable from "./CalendarWeekTable.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarWeekTable",
        component: CalendarWeekTable,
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
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Writing")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Research")).toHaveFocus();
    }}
>
    <CalendarWeekTable label="Week of 6 January 2025">
        <thead>
            <tr>
                <th scope="col">Time</th>
                <th scope="col">Mon</th>
                <th scope="col">Tue</th>
                <th scope="col">Wed</th>
                <th scope="col">Thu</th>
                <th scope="col">Fri</th>
                <th scope="col">Sat</th>
                <th scope="col">Sun</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td>09:00</td>
                <td>Planning</td>
                <td>Writing</td>
                <td>Review</td>
                <td>Workshop</td>
                <td>Demo</td>
                <td>Closed</td>
                <td>Closed</td>
            </tr>
            <tr>
                <td>10:00</td>
                <td>Design</td>
                <td>Research</td>
                <td>Testing</td>
                <td>Support</td>
                <td>Retrospective</td>
                <td>Closed</td>
                <td>Closed</td>
            </tr>
        </tbody>
    </CalendarWeekTable>
</Story>
