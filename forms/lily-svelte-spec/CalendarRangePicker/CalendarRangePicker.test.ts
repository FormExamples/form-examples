import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import Subject from "./CalendarRangePicker.svelte";

function textSnippet(text: string) {
    return (($anchor: Comment) => {
        $anchor.before(document.createTextNode(text));
    }) as any;
}

describe("CalendarRangePicker", () => {
    test("renders group role", () => {
        render(Subject, { props: { label: "Dates", children: textSnippet("cal") } });
        expect(screen.getByRole("group")).toBeTruthy();
    });
    test("has aria-label", () => {
        render(Subject, { props: { label: "Select dates", children: textSnippet("cal") } });
        expect(screen.getByLabelText("Select dates")).toBeTruthy();
    });
    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "D", "data-testid": "crp", children: textSnippet("x") },
        });
        expect(screen.getByTestId("crp")).toBeTruthy();
    });

    test("a blank label lets the visible heading name the date range group", async () => {
        const { container, rerender } = render(Subject, {
            props: { label: "  ", "aria-labelledby": "period", children: textSnippet("Dates") },
        });
        const heading = document.createElement("h2");
        heading.id = "period";
        heading.textContent = "Travel dates";
        container.prepend(heading);
        const group = screen.getByRole("group", { name: "Travel dates" });
        expect(group.hasAttribute("aria-label")).toBe(false);
        await rerender({ "aria-labelledby": undefined, label: "Booking dates" });
        expect(screen.getByRole("group", { name: "Booking dates" })).toBe(group);
    });
});
