<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTable from "../CalendarTable/CalendarTable.svelte";
    import CalendarTableBody from "../CalendarTableBody/CalendarTableBody.svelte";
    import CalendarTableRow from "../CalendarTableRow/CalendarTableRow.svelte";
    import CalendarTableTD from "../CalendarTableTD/CalendarTableTD.svelte";
    import CalendarTableHead from "../CalendarTableHead/CalendarTableHead.svelte";
    import CalendarTableFoot from "./CalendarTableFoot.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarTableFoot",
        component: CalendarTableFoot,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        await expect(canvas.getByText("2 days").closest("tfoot")).toBeInTheDocument();
        const table = canvas.getByRole("grid", { name: "January 2025" });
        const first = canvas.getByText("13");
        const next = canvas.getByText("14");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <CalendarTable label="January 2025"
        ><CalendarTableHead
            ><CalendarTableRow
                ><th scope="col">Monday</th><th scope="col">Tuesday</th></CalendarTableRow
            ></CalendarTableHead
        ><CalendarTableBody
            ><CalendarTableRow
                ><CalendarTableTD
                    selected
                    today>13</CalendarTableTD
                ><CalendarTableTD>14</CalendarTableTD></CalendarTableRow
            ></CalendarTableBody
        ><CalendarTableFoot
            ><CalendarTableRow><td colspan="2">2 days</td></CalendarTableRow></CalendarTableFoot
        ></CalendarTable
    >
</Story>
