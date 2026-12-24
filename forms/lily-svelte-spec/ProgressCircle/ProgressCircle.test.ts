import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./ProgressCircle.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("ProgressCircle", () => {
    test("renders with Progress role", () => {
        render(Subject, { props: { label: "Loading" } });
        expect(screen.getByRole("progressbar")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Upload progress" } });
        expect(screen.getByLabelText("Upload progress")).toBeTruthy();
    });

    test("sets aria-valuenow", () => {
        render(Subject, { props: { label: "P", value: 75 } });
        expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("75");
    });

    test("sets aria-valuemin and aria-valuemax", () => {
        render(Subject, { props: { label: "P", min: 0, max: 200 } });
        const el = screen.getByRole("progressbar");
        expect(el.getAttribute("aria-valuemin")).toBe("0");
        expect(el.getAttribute("aria-valuemax")).toBe("200");
    });

    test("renders children", () => {
        render(Subject, { props: { label: "P", children: textSnippet("75%") } });
        expect(screen.getByRole("progressbar").textContent).toContain("75%");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "P", "data-testid": "pc" } });
        expect(screen.getByTestId("pc")).toBeTruthy();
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
