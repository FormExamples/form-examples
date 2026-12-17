import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./SwitchButton.svelte";

describe("SwitchButton", () => {
    test("renders with switch role", () => {
        render(Subject, { props: { label: "Toggle" } });
        expect(screen.getByRole("switch")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Enable notifications" } });
        expect(screen.getByLabelText("Enable notifications")).toBeTruthy();
    });

    test("has aria-checked false by default", () => {
        render(Subject, { props: { label: "Toggle" } });
        expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("false");
    });

    test("toggles on click", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Toggle" } });
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("toggles on space key", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Toggle" } });
        const sw = screen.getByRole("switch");
        sw.focus();
        await user.keyboard(" ");
        expect(sw.getAttribute("aria-checked")).toBe("true");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "Toggle", disabled: true } });
        expect((screen.getByRole("switch") as HTMLButtonElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "T", "data-testid": "sw" } });
        expect(screen.getByTestId("sw")).toBeTruthy();
    });

    test("ignores click and Space when disabled, and ignores unrelated keys", async () => {
        const { unmount } = render(Subject, { props: { label: "Toggle", disabled: true } });
        const sw = screen.getByRole("switch");
        await fireEvent.click(sw);
        await fireEvent.keyDown(sw, { key: " " });
        expect(sw.getAttribute("aria-checked")).toBe("false");
        unmount();

        render(Subject, { props: { label: "Toggle" } });
        const enabledSw = screen.getByRole("switch");
        await fireEvent.keyDown(enabledSw, { key: "a" });
        expect(enabledSw.getAttribute("aria-checked")).toBe("false");
    });
});
