<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTable from "../CalendarTable/CalendarTable.svelte";
    import CalendarTableBody from "./CalendarTableBody.svelte";
    import CalendarTableRow from "../CalendarTableRow/CalendarTableRow.svelte";
    import CalendarTableTD from "../CalendarTableTD/CalendarTableTD.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarTableBody",
        component: CalendarTableBody,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const table = canvas.getByRole("grid", { name: "January 2025" });
        const first = canvas.getByText("13");
        const next = canvas.getByText("14");
        await expect(first.closest("tbody")).toBe(table.querySelector("tbody"));
    }}
>
    <CalendarTable label="January 2025"
        ><CalendarTableBody
            ><CalendarTableRow
                ><CalendarTableTD
                    selected
                    today>13</CalendarTableTD
                ><CalendarTableTD>14</CalendarTableTD></CalendarTableRow
            ></CalendarTableBody
        ></CalendarTable
    >
</Story>
