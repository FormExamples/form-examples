<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTableTH from "./CalendarTableTH.svelte";
    import CalendarTable from "../CalendarTable/CalendarTable.svelte";
    const { Story } = defineMeta({ title: "Headless/CalendarTableTH", component: CalendarTableTH });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas }) => {
        const first = canvas.getByText("Time");
        await expect(first).toHaveAttribute("rowspan", "0");
        await expect(first).toHaveAttribute("scope", "col");
        const group = canvas.getByText("Weekdays");
        await expect(group).toHaveAttribute("colspan", "2");
        await expect(group).toHaveAttribute("scope", "colgroup");
    }}
>
    <CalendarTable label="Office hours">
        <colgroup span={1}></colgroup>
        <colgroup span={2}></colgroup>
        <thead>
            <tr>
                <CalendarTableTH rowspan={0}>Time</CalendarTableTH>
                <CalendarTableTH
                    scope="colgroup"
                    colspan={2}>Weekdays</CalendarTableTH
                >
            </tr>
            <tr>
                <CalendarTableTH>Monday</CalendarTableTH>
                <CalendarTableTH>Tuesday</CalendarTableTH>
            </tr>
        </thead>
    </CalendarTable>
</Story>
