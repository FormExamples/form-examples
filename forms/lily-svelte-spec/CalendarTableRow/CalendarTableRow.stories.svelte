<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CalendarTable from "../CalendarTable/CalendarTable.svelte";
    import CalendarTableBody from "../CalendarTableBody/CalendarTableBody.svelte";
    import CalendarTableRow from "./CalendarTableRow.svelte";
    import CalendarTableTD from "../CalendarTableTD/CalendarTableTD.svelte";
    const { Story } = defineMeta({
        title: "Headless/CalendarTableRow",
        component: CalendarTableRow,
    });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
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
