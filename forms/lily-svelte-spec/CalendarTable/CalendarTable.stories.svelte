<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTable from "./CalendarTable.svelte";
    const { Story } = defineMeta({ title: "Headless/CalendarTable", component: CalendarTable });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const start = canvas.getByText("Today");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Today")).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Next week")).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Later")).toHaveFocus();
    }}
>
    <CalendarTable label="Appointment dates">
        <tbody>
            <tr>
                <td
                    onkeydown={(event) => {
                        if (event.key === "ArrowRight") event.preventDefault();
                    }}>Today</td
                >
                <td>Tomorrow</td>
            </tr>
            <tr>
                <td>Next week</td>
                <td>Later</td>
            </tr>
        </tbody>
    </CalendarTable>
</Story>
