import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./ToggleButton.svelte";

describe("ToggleButton", () => {
    test("renders a native button with no switch role: the toggle button pattern", () => {
        render(Subject, { props: { label: "Dark mode" } });
        expect(screen.getByRole("button").getAttribute("role")).toBeNull();
        expect(screen.queryByRole("switch")).toBeNull();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Dark mode" } });
        expect(screen.getByLabelText("Dark mode")).toBeTruthy();
    });

    test("has aria-pressed false by default", () => {
        render(Subject, { props: { label: "ToggleButton" } });
        expect(screen.getByRole("button").getAttribute("aria-pressed")).toBe("false");
    });

    test("toggles on click", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "ToggleButton" } });
        const btn = screen.getByRole("button");
        await user.click(btn);
        expect(btn.getAttribute("aria-pressed")).toBe("true");
    });

    test("toggles on space key", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "ToggleButton" } });
        const btn = screen.getByRole("button");
        btn.focus();
        await user.keyboard(" ");
        expect(btn.getAttribute("aria-pressed")).toBe("true");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "ToggleButton", disabled: true } });
        expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "T", "data-testid": "tg" } });
        expect(screen.getByTestId("tg")).toBeTruthy();
    });

    test("Enter toggles it, as a native button does", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "ToggleButton" } });
        const btn = screen.getByRole("button");
        btn.focus();
        await user.keyboard("{Enter}");
        expect(btn.getAttribute("aria-pressed")).toBe("true");
    });

    test("ignores click and Space keydown when disabled", async () => {
        render(Subject, { props: { label: "ToggleButton", disabled: true } });
        const btn = screen.getByRole("button");
        await fireEvent.click(btn);
        await fireEvent.keyDown(btn, { key: " " });
        expect(btn.getAttribute("aria-pressed")).toBe("false");
    });

    test("a forwarded type and pressed attribute cannot change form behavior or state", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        const submit = vi.fn((event: Event) => event.preventDefault());
        form.addEventListener("submit", submit);
        try {
            render(Subject, {
                target: form,
                props: { label: "Bold", type: "submit", "aria-pressed": "true" },
            });
            const button = screen.getByRole("button");
            expect(button.getAttribute("aria-pressed")).toBe("false");
            await fireEvent.click(button);
            expect(button.getAttribute("aria-pressed")).toBe("true");
            expect(submit).not.toHaveBeenCalled();
        } finally {
            form.remove();
        }
    });
});
