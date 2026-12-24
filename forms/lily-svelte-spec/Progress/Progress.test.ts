import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Progress.svelte";

describe("Progress", () => {
    test("renders a progress element", () => {
        render(Subject, { props: { label: "Loading" } });
        expect(screen.getByRole("progressbar")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Upload progress" } });
        expect(screen.getByLabelText("Upload progress")).toBeTruthy();
    });

    test("sets value and max", () => {
        render(Subject, {
            props: { label: "Progress", value: 50, max: 100, "data-testid": "pb" },
        });
        const el = screen.getByTestId("pb") as HTMLProgressElement;
        expect(el.value).toBe(50);
        expect(el.max).toBe(100);
    });

    test("supports indeterminate state", () => {
        render(Subject, { props: { label: "Loading", "data-testid": "pb" } });
        const el = screen.getByTestId("pb") as HTMLProgressElement;
        expect(el.position).toBe(-1);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "P", "data-testid": "pb" } });
        expect(screen.getByTestId("pb")).toBeTruthy();
    });

    test("can return from zero to indeterminate and back", async () => {
        const { rerender, getByRole } = render(Subject, {
            props: { label: "Files", value: 0, max: 8 },
        });
        const progress = getByRole("progressbar") as HTMLProgressElement;
        expect(progress.position).toBe(0);
        await rerender({ value: undefined });
        expect(progress.hasAttribute("value")).toBe(false);
        expect(progress.position).toBe(-1);
        await rerender({ value: 2 });
        expect(progress.position).toBe(0.25);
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
