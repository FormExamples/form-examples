import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { tick } from "svelte";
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

    // P96-T45: with a name, the switch is a form field, as a checkbox is.
    test("with a name, the form sends name=value while on and nothing while off or disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        document.body.append(form);
        const { rerender } = render(Subject, {
            target: form,
            props: { label: "Reminders", name: "reminders", value: "yes" },
        });
        expect(new FormData(form).get("reminders")).toBeNull();
        await user.click(screen.getByRole("switch"));
        expect(new FormData(form).get("reminders")).toBe("yes");
        await rerender({ label: "Reminders", name: "reminders", value: "yes", disabled: true });
        expect(new FormData(form).get("reminders")).toBeNull();
        form.remove();
    });

    test("the value defaults to on, as a checkbox's", async () => {
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, {
            target: form,
            props: { label: "Reminders", name: "reminders", checked: true },
        });
        expect(new FormData(form).get("reminders")).toBe("on");
        form.remove();
    });

    test("a form reset puts the switch back to the state it was given first", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, { target: form, props: { label: "Reminders", name: "reminders" } });
        const sw = screen.getByRole("switch");
        await user.click(sw);
        expect(sw.getAttribute("aria-checked")).toBe("true");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        await tick();
        expect(sw.getAttribute("aria-checked")).toBe("false");
        expect(new FormData(form).get("reminders")).toBeNull();
        form.remove();
    });

    test("a cancelled form reset leaves the switch as the person left it", async () => {
        const user: UserEvent = userEvent.setup();
        const form = document.createElement("form");
        form.addEventListener("reset", (event) => event.preventDefault());
        document.body.append(form);
        render(Subject, { target: form, props: { label: "Reminders", name: "reminders" } });
        const sw = screen.getByRole("switch");
        await user.click(sw);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        await tick();
        expect(sw.getAttribute("aria-checked")).toBe("true");
        expect(new FormData(form).get("reminders")).toBe("on");
        form.remove();
    });

    test("without a name there is no form field inside the button", () => {
        render(Subject, { props: { label: "Reminders" } });
        expect(screen.getByRole("switch").querySelector("input")).toBeNull();
    });
});
