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
    import CalendarRangePicker from "./CalendarRangePicker.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarRangePicker",
        component: CalendarRangePicker,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await expect(canvas.getAllByRole("columnheader")).toHaveLength(2);
        const group = canvas.getByRole("group", { name: "Travel dates" });
        await expect(group).not.toHaveAttribute("aria-label");
        await expect(group).toContainElement(canvas.getByRole("grid"));
        const table = canvas.getByRole("grid", { name: "January 2025" });
        const first = canvas.getByText("13");
        const next = canvas.getByText("14");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(next).toHaveFocus();
        await expect(first).toHaveAttribute("tabindex", "-1");
        await expect(next).toHaveAttribute("tabindex", "0");
        await expect(next).not.toHaveAttribute("aria-selected");
        await expect(first).toHaveAttribute("aria-selected", "true");
        await expect(first).toHaveAttribute("aria-current", "date");
    }}
>
    <h2 id="travel-dates">Travel dates</h2>
    <CalendarRangePicker
        aria-labelledby="travel-dates"
        aria-label=" "
        ><CalendarTable label="January 2025"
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
            ></CalendarTable
        ></CalendarRangePicker
    >
</Story>
