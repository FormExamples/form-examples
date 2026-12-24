import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { resetDevWarnings } from "../dev-warning";
import WheelPicker from "./WheelPicker.svelte";

const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April", disabled: true },
    { value: "5", label: "May" },
];
const make = (props: Record<string, unknown> = {}) =>
    render(WheelPicker, { props: { label: "Month", options: months, value: "2", ...props } });
const list = () => screen.getByRole("listbox");
const selected = () => document.querySelector('[role="option"][aria-selected="true"]')?.textContent;

describe("WheelPicker", () => {
    it("renders a div with the base class first, then the consumer class, and a vertical listbox inside", () => {
        const { container } = make({ class: "mine" });
        expect(container.querySelector("div.wheel-picker")!.getAttribute("class")).toBe(
            "wheel-picker mine",
        );
        expect(list().getAttribute("aria-orientation")).toBe("vertical");
        expect(list().getAttribute("aria-label")).toBe("Month");
        expect(list().className).toBe("wheel-picker-list");
    });

    it("renders one option per entry and marks only the selected one", () => {
        make();
        expect(screen.getAllByRole("option")).toHaveLength(5);
        expect(selected()).toBe("February");
        expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    });

    it("points aria-activedescendant at the selected option and keeps focus on the list", () => {
        make();
        const id = list().getAttribute("aria-activedescendant")!;
        expect(document.getElementById(id)!.textContent).toBe("February");
        expect(list().getAttribute("tabindex")).toBe("0");
    });

    it("selects nothing, and has no activedescendant, for an unknown value", () => {
        make({ value: "" });
        expect(selected()).toBeUndefined();
        expect(list().hasAttribute("aria-activedescendant")).toBe(false);
    });

    it("ArrowDown selects the next enabled option, skipping a disabled one, and calls onChange once", async () => {
        const onChange = vi.fn();
        make({ value: "3", onChange });
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("May");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("5");
    });

    it("ArrowUp, Home and End move the selection", async () => {
        make();
        await fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("January");
        await fireEvent.keyDown(list(), { key: "End" });
        expect(selected()).toBe("May");
        await fireEvent.keyDown(list(), { key: "Home" });
        expect(selected()).toBe("January");
    });

    it("stops at the ends unless loop is set", async () => {
        const first = make({ value: "1" });
        await fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("January");
        first.unmount();
        make({ value: "1", loop: true });
        await fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("May");
    });

    it("PageDown moves by pageSize", async () => {
        make({ value: "1", pageSize: 2 });
        await fireEvent.keyDown(list(), { key: "PageDown" });
        expect(selected()).toBe("March");
    });

    it("type-ahead selects the option starting with the typed letter", async () => {
        make({ value: "1" });
        await fireEvent.keyDown(list(), { key: "m" });
        expect(selected()).toBe("March");
    });

    it.each(["𠮷", "가", "e\u0301"])(
        "cycles the Unicode initial %s through enabled options and wraps",
        async (key) => {
            const initial = key.normalize("NFC");
            const options = [
                { value: "first", label: `${initial} A` },
                { value: "disabled", label: `${initial} B`, disabled: true },
                { value: "second", label: `${initial} C` },
            ];
            make({ options, value: "first" });
            const [first, , second] = screen.getAllByRole("option");
            await fireEvent.keyDown(list(), { key, isComposing: true });
            expect(list().getAttribute("aria-activedescendant")).toBe(first.id);
            await fireEvent.keyDown(list(), { key });
            expect(list().getAttribute("aria-activedescendant")).toBe(second.id);
            await fireEvent.keyDown(list(), { key });
            expect(list().getAttribute("aria-activedescendant")).toBe(first.id);
        },
    );

    it("prevents the page scroll for the keys it handles", async () => {
        make();
        const notPrevented = await fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(notPrevented).toBe(false);
    });

    it("clicking an enabled option selects it and a disabled one does nothing", async () => {
        const onChange = vi.fn();
        make({ onChange });
        await fireEvent.click(screen.getByText("May"));
        expect(selected()).toBe("May");
        await fireEvent.click(screen.getByText("April"));
        expect(selected()).toBe("May");
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("selecting the value already held is a no-op (no onChange)", async () => {
        const onChange = vi.fn();
        make({ value: "5", onChange });
        await fireEvent.keyDown(list(), { key: "End" });
        await fireEvent.click(screen.getByText("May"));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("marks disabled options with aria-disabled", () => {
        make();
        expect(screen.getByText("April").getAttribute("aria-disabled")).toBe("true");
        expect(screen.getByText("March").hasAttribute("aria-disabled")).toBe(false);
    });

    it("when disabled: not focusable, ignores keys and clicks", async () => {
        const onChange = vi.fn();
        make({ disabled: true, onChange });
        expect(list().getAttribute("tabindex")).toBe("-1");
        expect(list().getAttribute("aria-disabled")).toBe("true");
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        await fireEvent.click(screen.getByText("May"));
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
    });

    it("renders a hidden input only when a name is given, carrying the value", () => {
        const { container, unmount } = make();
        expect(container.querySelector("input")).toBeNull();
        unmount();
        const named = make({ name: "month" });
        const input = named.container.querySelector("input[type=hidden]") as HTMLInputElement;
        expect(input.name).toBe("month");
        expect(input.value).toBe("2");
    });

    it("a disabled picker's hidden input is disabled, so it is not submitted", () => {
        const form = document.body.appendChild(document.createElement("form"));
        render(WheelPicker, {
            target: form,
            props: { label: "Month", options: months, value: "2", name: "month", disabled: true },
        });
        expect((form.querySelector("input[type=hidden]") as HTMLInputElement).disabled).toBe(true);
        expect(new FormData(form).has("month")).toBe(false);
        form.remove();
    });

    it("passes form to the hidden input", () => {
        const { container } = make({ name: "month", form: "elsewhere" });
        expect(container.querySelector("input[type=hidden]")!.getAttribute("form")).toBe(
            "elsewhere",
        );
    });

    it("an arrow after reset moves from the initial value and survives deferred restoration", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        const onChange = vi.fn();
        render(WheelPicker, {
            target: form,
            props: { label: "Month", options: months, value: "2", name: "month", onChange },
        });
        await fireEvent.keyDown(list(), { key: "Home" });
        form.reset();
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(selected()).toBe("March");
        form.remove();
    });

    it("form reset puts the picker back to its first value and reports it", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        const onChange = vi.fn();
        render(WheelPicker, {
            target: form,
            props: { label: "Month", options: months, value: "2", name: "month", onChange },
        });
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("March");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(selected()).toBe("February");
        expect((form.querySelector("input[type=hidden]") as HTMLInputElement).value).toBe("2");
        expect(onChange).toHaveBeenLastCalledWith("2");
        form.remove();
    });

    it("a cancelled form reset leaves the picker where it is", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        const onChange = vi.fn();
        render(WheelPicker, {
            target: form,
            props: { label: "Month", options: months, value: "2", name: "month", onChange },
        });
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        onChange.mockClear();
        form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(selected()).toBe("March");
        expect(onChange).not.toHaveBeenCalled();
        form.remove();
    });

    it("a form reset when nothing has changed reports nothing", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        const onChange = vi.fn();
        render(WheelPicker, {
            target: form,
            props: { label: "Month", options: months, value: "2", name: "month", onChange },
        });
        onChange.mockClear();
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
        form.remove();
    });

    it("horizontal: aria-orientation, ArrowRight and ArrowLeft move, ArrowDown does not", async () => {
        make({ orientation: "horizontal" });
        expect(list().getAttribute("aria-orientation")).toBe("horizontal");
        await fireEvent.keyDown(list(), { key: "ArrowRight" });
        expect(selected()).toBe("March");
        await fireEvent.keyDown(list(), { key: "ArrowLeft" });
        expect(selected()).toBe("February");
        await fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("February");
    });

    it("horizontal, right-to-left: the arrows swap", async () => {
        const rtl = document.body.appendChild(document.createElement("div"));
        rtl.setAttribute("dir", "rtl");
        render(WheelPicker, {
            target: rtl,
            props: { label: "Month", options: months, value: "2", orientation: "horizontal" },
        });
        await fireEvent.keyDown(list(), { key: "ArrowLeft" });
        expect(selected()).toBe("March");
        await fireEvent.keyDown(list(), { key: "ArrowRight" });
        expect(selected()).toBe("February");
        rtl.remove();
    });

    // jsdom lays nothing out, so each option's box is set by hand: 40px rows, the list's middle at 100.
    function layOut(scrolledBy: number) {
        list().getBoundingClientRect = () =>
            ({ top: 0, height: 200, left: 0, width: 100 }) as DOMRect;
        screen.getAllByRole("option").forEach((option, index) => {
            option.getBoundingClientRect = () =>
                ({ top: index * 40 - scrolledBy, height: 40, left: 0, width: 100 }) as DOMRect;
        });
    }

    const quiet = () => new Promise((resolve) => setTimeout(resolve, 200));

    it("scrolling chooses the option the wheel settles on, once", async () => {
        const onChange = vi.fn();
        make({ onChange });
        layOut(0); // the middles are 20, 60, 100, 140, 180: March is at the list's middle
        await fireEvent.wheel(list());
        await fireEvent.scroll(list());
        await fireEvent(list(), new Event("scrollend"));
        // Not at scrollend itself, but once the wheel has been quiet (tasks.md P96-T56).
        expect(selected()).toBe("February");
        await quiet();
        expect(selected()).toBe("March");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("3");
    });

    it("a scrollend between steps of one gesture (Firefox) chooses once, where the wheel stops", async () => {
        const onChange = vi.fn();
        make({ onChange });
        layOut(0);
        await fireEvent.wheel(list());
        await fireEvent.scroll(list());
        await fireEvent(list(), new Event("scrollend"));
        layOut(80); // two notches on: May is at the middle
        await fireEvent.wheel(list());
        await fireEvent.scroll(list());
        await fireEvent(list(), new Event("scrollend"));
        await quiet();
        expect(selected()).toBe("May");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("5");
    });

    it("a scroll with no gesture before it chooses nothing", async () => {
        const onChange = vi.fn();
        make({ onChange });
        layOut(0);
        await fireEvent.scroll(list());
        await fireEvent(list(), new Event("scrollend"));
        await quiet();
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
    });

    it("scrolling skips a disabled option, and settles without scrollend too", async () => {
        make();
        layOut(30); // the middles are -10, 30, 70, 110, 150: April (disabled) is nearest, then March
        await fireEvent.wheel(list());
        await fireEvent.scroll(list());
        await quiet();
        expect(selected()).toBe("March");
    });

    it("a disabled picker ignores scrolling", async () => {
        make({ disabled: true });
        layOut(0);
        await fireEvent.wheel(list());
        await fireEvent(list(), new Event("scrollend"));
        await quiet();
        expect(selected()).toBe("February");
    });

    it("passes rest props to the root", () => {
        const { container } = make({ "data-testid": "wp", id: "x" });
        const root = container.querySelector("div.wheel-picker")!;
        expect(root.getAttribute("data-testid")).toBe("wp");
        expect(root.id).toBe("x");
    });

    it("unmatched type-ahead keeps the current selection unchanged", async () => {
        const onChange = vi.fn();
        make({ value: "2", onChange });
        await fireEvent.keyDown(list(), { key: "z" });
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
    });
});

describe("WheelPicker and modifier keys", () => {
    // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.
    it("leaves Alt, Ctrl and Meta to the browser", () => {
        const { container } = render(WheelPicker, {
            props: {
                label: "L",
                options: [
                    { value: "a", label: "A" },
                    { value: "b", label: "B" },
                ],
            },
        });
        const el = container.querySelector<HTMLElement>('[role="listbox"]')!;
        const press = (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent("keydown", {
                key,
                bubbles: true,
                cancelable: true,
                ...init,
            });
            el.dispatchEvent(event);
            return event.defaultPrevented;
        };
        for (const modifier of ["altKey", "ctrlKey", "metaKey"])
            expect(press("ArrowDown", { [modifier]: true })).toBe(false);
        expect(press("ArrowDown")).toBe(true);
    });
});

describe("WheelPicker names (tasks.md P85-T24)", () => {
    it("labelledBy names the listbox by a visible label: no label, no aria-label, no warning", () => {
        resetDevWarnings();
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const page = document.createElement("div");
        page.innerHTML = '<span id="hours-label">Hours</span>';
        document.body.append(page);
        render(WheelPicker, {
            target: page,
            props: { labelledBy: "hours-label", options: months },
        });
        const listbox = page.querySelector('[role="listbox"]')!;
        expect(listbox.getAttribute("aria-labelledby")).toBe("hours-label");
        expect(listbox.hasAttribute("aria-label")).toBe(false);
        expect(warn.mock.calls.flat().join(" ")).not.toContain("has no accessible name");
        warn.mockRestore();
        page.remove();
    });

    it("an empty label renders no aria-label", () => {
        make({ label: "", labelledBy: "elsewhere" });
        expect(list().hasAttribute("aria-label")).toBe(false);
    });

    it("aria-labelledby in restProps lands on the root, so it does not count as the listbox's name", () => {
        resetDevWarnings();
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        render(WheelPicker, { props: { "aria-labelledby": "x", options: months } });
        expect(warn.mock.calls.flat().join(" ")).toContain("has no accessible name");
        warn.mockRestore();
    });

    it("a selection made after external form reset wins over the deferred restore", async () => {
        const form = document.body.appendChild(document.createElement("form"));
        form.id = "month-form";
        try {
            make({ form: form.id, name: "month" });
            await fireEvent.click(screen.getByRole("option", { name: "March" }));
            form.reset();
            await fireEvent.click(screen.getByRole("option", { name: "May" }));
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(new FormData(form).get("month")).toBe("5");
            expect(selected()).toBe("May");
        } finally {
            form.remove();
        }
    });
});
