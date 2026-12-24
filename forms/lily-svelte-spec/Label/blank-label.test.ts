// A blank label is left out, so it does not hide the name that a caption, a legend or aria-labelledby gives.
import { render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { expect, test } from "vitest";

import CalendarDayTable from "../CalendarDayTable/CalendarDayTable.svelte";
import CalendarMonthTable from "../CalendarMonthTable/CalendarMonthTable.svelte";
import CalendarTable from "../CalendarTable/CalendarTable.svelte";
import CalendarWeekTable from "../CalendarWeekTable/CalendarWeekTable.svelte";
import CalendarYearTable from "../CalendarYearTable/CalendarYearTable.svelte";
import DataTable from "../DataTable/DataTable.svelte";
import KanbanTable from "../KanbanTable/KanbanTable.svelte";
import RailLink from "../RailLink/RailLink.svelte";

test.each(
    Object.entries({
        CalendarDayTable,
        CalendarMonthTable,
        CalendarTable,
        CalendarWeekTable,
        CalendarYearTable,
        DataTable,
        KanbanTable,
    }),
)("%s renders no aria-label for a blank label", (_name, component) => {
    const { container } = render(component as unknown as Component, {
        props: { label: " ", "aria-labelledby": "caption" } as Record<string, unknown>,
    });
    const grid = container.querySelector('[role="grid"]')!;
    expect(grid.hasAttribute("aria-label")).toBe(false);
    expect(grid.getAttribute("aria-labelledby")).toBe("caption");
});

test("RailLink with no text of its own renders no tooltip", () => {
    const { container } = render(RailLink as unknown as Component, {
        props: { href: "/", label: " ", "aria-labelledby": "caption" } as Record<string, unknown>,
    });
    expect(container.querySelector("a")).not.toBeNull();
    expect(container.querySelector(".rail-link-tooltip")).toBeNull();
});
