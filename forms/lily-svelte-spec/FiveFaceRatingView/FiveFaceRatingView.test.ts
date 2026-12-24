import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./FiveFaceRatingView.svelte";

describe("FiveFaceRatingView", () => {
    test("renders with img role", () => {
        render(Subject, { props: { value: 3, label: "Okay" } });
        expect(screen.getByRole("img", { name: "Okay" })).toBeTruthy();
    });

    test("without labels the face text is the number, not an English word", () => {
        render(Subject, { props: { value: 4, label: "R" } });
        expect(screen.getByRole("img").textContent?.trim()).toBe("4");
    });

    test("has data-value", () => {
        render(Subject, { props: { value: 2, label: "R" } });
        expect(screen.getByRole("img").getAttribute("data-value")).toBe("2");
    });

    test("supports custom labels", () => {
        render(Subject, {
            props: { value: 1, label: "R", labels: ["Awful", "Poor", "Fine", "Nice", "Great"] },
        });
        expect(screen.getByRole("img").textContent).toContain("Awful");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { value: 1, label: "R", "data-testid": "fv" } });
        expect(screen.getByTestId("fv")).toBeTruthy();
    });

    test("renders empty text when value is outside labels range", () => {
        render(Subject, { props: { value: 0, label: "Unrated" } });
        expect(screen.getByRole("img", { name: "Unrated" }).textContent?.trim()).toBe("");
    });

    test("a blank overall label falls back to the translated face as the value changes", async () => {
        const { rerender, getByRole } = render(Subject, {
            props: {
                label: " ",
                value: 1,
                labels: ["Pas du tout", "Un peu", "Moyen", "Bien", "Très bien"],
            },
        });
        const face = getByRole("img", { name: "Pas du tout" });
        await rerender({ value: 5 });
        expect(getByRole("img", { name: "Très bien" })).toBe(face);
    });
    test("an empty forwarded name preserves the supplied label", async () => {
        const { getByRole, rerender } = render(Subject, {
            props: { label: "Activity", value: 1, "aria-label": "Account activity" },
        });
        const element = getByRole("img", { name: "Account activity" });
        await rerender({ "aria-label": "  " });
        expect(getByRole("img", { name: "Activity" })).toBe(element);
    });
});
