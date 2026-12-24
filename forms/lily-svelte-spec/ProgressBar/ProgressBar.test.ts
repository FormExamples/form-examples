import { render } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import Subject from "./ProgressBar.svelte";

describe("ProgressBar", () => {
    test("renders root with class progress-bar", () => {
        const { container } = render(Subject, { props: { value: 42, label: "Test" } });
        expect(container.querySelector(".progress-bar")).toBeTruthy();
    });

    test("non-finite ARIA values are omitted and can recover to a range including zero", async () => {
        const { getByRole, rerender } = render(Subject, {
            props: { label: "Files", min: -Infinity, max: Infinity, value: NaN },
        });
        const bar = getByRole("progressbar", { name: "Files" });
        for (const attribute of ["aria-valuemin", "aria-valuemax", "aria-valuenow"])
            expect(bar.hasAttribute(attribute)).toBe(false);
        await rerender({ value: 0, min: -1, max: 1 });
        expect(bar.getAttribute("aria-valuemin")).toBe("-1");
        expect(bar.getAttribute("aria-valuemax")).toBe("1");
        expect(bar.getAttribute("aria-valuenow")).toBe("0");
    });
    test("an empty forwarded name preserves the supplied label", async () => {
        const { getByRole, rerender } = render(Subject, {
            props: { label: "Activity", value: 1, "aria-label": "Account activity" },
        });
        const element = getByRole("progressbar", { name: "Account activity" });
        await rerender({ "aria-label": "  " });
        expect(getByRole("progressbar", { name: "Activity" })).toBe(element);
    });
});
