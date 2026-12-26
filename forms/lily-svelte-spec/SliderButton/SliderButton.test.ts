import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";
import SliderButton from "./SliderButton.svelte";

const slider = () => screen.getByRole("slider", { name: "Confirm order" });

describe("SliderButton", () => {
    test("is a button with role slider, labelled, starting at 0 of 100", () => {
        render(SliderButton, { props: { label: "Confirm order" } });
        expect(slider().tagName).toBe("BUTTON");
        expect(slider().getAttribute("type")).toBe("button");
        expect(slider().getAttribute("class")).toContain("slider-button");
        expect(
            ["aria-valuenow", "aria-valuemin", "aria-valuemax"].map((a) =>
                slider().getAttribute(a),
            ),
        ).toEqual(["0", "0", "100"]);
    });

    test("ArrowRight and ArrowLeft move by step; Home returns to 0", async () => {
        render(SliderButton, { props: { label: "Confirm order", step: 25 } });
        await fireEvent.keyDown(slider(), { key: "ArrowRight" });
        await fireEvent.keyDown(slider(), { key: "ArrowRight" });
        expect(slider().getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.keyDown(slider(), { key: "ArrowLeft" });
        expect(slider().getAttribute("aria-valuenow")).toBe("25");
        await fireEvent.keyDown(slider(), { key: "Home" });
        expect(slider().getAttribute("aria-valuenow")).toBe("0");
        await fireEvent.keyDown(slider(), { key: "ArrowLeft" });
        expect(slider().getAttribute("aria-valuenow")).toBe("0");
    });

    test("reaching 100 confirms once and resets", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", step: 50, onconfirm } });
        await fireEvent.keyDown(slider(), { key: "ArrowRight" });
        expect(onconfirm).not.toHaveBeenCalled();
        await fireEvent.keyDown(slider(), { key: "ArrowRight" });
        expect(onconfirm).toHaveBeenCalledTimes(1);
        expect(slider().getAttribute("aria-valuenow")).toBe("0");
    });

    test("End, Enter and Space confirm immediately", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", onconfirm } });
        for (const key of ["End", "Enter", " "]) await fireEvent.keyDown(slider(), { key });
        expect(onconfirm).toHaveBeenCalledTimes(3);
    });

    test("cancels the keys it handles and leaves Tab alone", async () => {
        render(SliderButton, { props: { label: "Confirm order" } });
        const press = (key: string) => {
            const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
            slider().dispatchEvent(event);
            return event.defaultPrevented;
        };
        expect(["ArrowRight", "Enter", "Tab"].map(press)).toEqual([true, true, false]);
    });

    test("disabled ignores keys and confirms nothing", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", disabled: true, onconfirm } });
        expect((slider() as HTMLButtonElement).disabled).toBe(true);
        await fireEvent.keyDown(slider(), { key: "End" });
        await fireEvent.keyDown(slider(), { key: "ArrowRight" });
        expect(onconfirm).not.toHaveBeenCalled();
        expect(slider().getAttribute("aria-valuenow")).toBe("0");
    });
});

describe("SliderButton in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", async () => {
        render(SliderButton, { props: { label: "Confirm" } });
        const slider = screen.getByRole("slider");
        slider.style.direction = "rtl";
        await fireEvent.keyDown(slider, { key: "ArrowLeft" });
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });
});

describe("SliderButton and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        render(SliderButton, { props: { label: "L" } });
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".slider-button")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowRight",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

describe("SliderButton confirmation", () => {
    test("holding a key cannot confirm and Escape discards a partial move", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", step: 50, onconfirm } });
        const control = slider();
        await fireEvent.keyDown(control, { key: "ArrowRight" });
        await fireEvent.keyDown(control, { key: "ArrowRight", repeat: true });
        await fireEvent.keyDown(control, { key: "Enter", isComposing: true });
        expect(onconfirm).not.toHaveBeenCalled();
        expect(control.getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.keyDown(control, { key: "Escape" });
        expect(control.getAttribute("aria-valuenow")).toBe("0");
    });
    test("a new press supersedes an interrupted drag even when it starts mid-track", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", onconfirm } });
        const control = slider();
        // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
        control.setPointerCapture = () => {};
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const contact = { pointerId: 1, clientX: 5, clientY: 10, button: 0, isPrimary: true };
        await fireEvent.pointerDown(control, contact);
        await fireEvent.pointerMove(control, { ...contact, clientX: 65 });
        await fireEvent.pointerDown(control, { ...contact, clientX: 70 });
        await fireEvent.pointerUp(control, { ...contact, clientX: 99 });
        await fireEvent.keyDown(control, { key: "Enter", keyCode: 229 });
        expect(onconfirm).not.toHaveBeenCalled();
        expect(control.getAttribute("aria-valuenow")).toBe("0");
        await fireEvent.pointerDown(control, contact);
        await fireEvent.pointerUp(control, { ...contact, clientX: 99 });
        expect(onconfirm).toHaveBeenCalledOnce();
    });
    test("only the dragging pointer can confirm, and releasing outside or canceling aborts", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", onconfirm } });
        const control = slider();
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(10, 10, 100, 20));
        const point = (x: number, pointerId = 1) => ({
            pointerId,
            clientX: x,
            clientY: 20,
            button: 0,
            isPrimary: true,
        });
        await fireEvent.pointerDown(control, point(10));
        await fireEvent.pointerMove(control, point(60));
        expect(control.getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.pointerUp(control, point(110, 2));
        expect(control.getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.pointerCancel(control, point(100));
        await fireEvent.pointerUp(control, point(110));
        await fireEvent.pointerDown(control, point(10));
        await fireEvent.pointerUp(control, point(111));
        expect(onconfirm).not.toHaveBeenCalled();
        await fireEvent.pointerDown(control, point(10));
        await fireEvent.pointerUp(control, point(109));
        expect(onconfirm).toHaveBeenCalledOnce();
        expect(control.getAttribute("aria-valuenow")).toBe("0");
    });
    test("aria-disabled blocks both activation paths and cancels an in-progress confirmation", async () => {
        const onconfirm = vi.fn();
        const { rerender } = render(SliderButton, { props: { label: "Confirm order", onconfirm } });
        const control = slider();
        await fireEvent.keyDown(control, { key: "ArrowUp" });
        await rerender({ "aria-disabled": true });
        expect(control.getAttribute("aria-valuenow")).toBe("0");
        await fireEvent.keyDown(control, { key: "Enter" });
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const pointer = { pointerId: 1, clientY: 10, button: 0, isPrimary: true };
        await fireEvent.pointerDown(control, { ...pointer, clientX: 5 });
        await fireEvent.pointerUp(control, { ...pointer, clientX: 95 });
        expect(onconfirm).not.toHaveBeenCalled();
        await rerender({ "aria-disabled": "false" });
        await fireEvent.keyDown(control, { key: "Enter" });
        expect(onconfirm).toHaveBeenCalledOnce();
    });

    test("a right-to-left drag can reach the end, back out, then confirm on release", async () => {
        const onconfirm = vi.fn();
        render(SliderButton, { props: { dir: "rtl", label: "Confirm order", onconfirm } });
        const control = slider();
        // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
        control.setPointerCapture = () => {};
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const point = (clientX: number) => ({
            clientX,
            clientY: 10,
            pointerId: 8,
            isPrimary: true,
            button: 0,
        });
        await fireEvent.pointerDown(control, point(90));
        await fireEvent.pointerMove(control, point(10));
        expect(control.getAttribute("aria-valuenow")).toBe("100");
        expect(onconfirm).not.toHaveBeenCalled();
        await fireEvent.pointerUp(control, point(30));
        expect(onconfirm).not.toHaveBeenCalled();
        await fireEvent.pointerDown(control, point(90));
        await fireEvent.pointerUp(control, point(10));
        expect(onconfirm).toHaveBeenCalledOnce();
    });
    test("unmount releases any outstanding capture without confirming", async () => {
        const onconfirm = vi.fn();
        const { unmount } = render(SliderButton, { props: { label: "Confirm order", onconfirm } });
        const control = slider();
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const releasePointerCapture = vi.fn();
        Object.assign(control, {
            setPointerCapture: vi.fn(),
            hasPointerCapture: () => true,
            releasePointerCapture,
        });
        await fireEvent.pointerDown(control, {
            pointerId: 7,
            clientX: 2,
            clientY: 10,
            button: 0,
            isPrimary: true,
        });
        unmount();
        expect(releasePointerCapture).toHaveBeenCalledWith(7);
        expect(onconfirm).not.toHaveBeenCalled();
    });
    test("spread attributes cannot change the confirmation button into a submit action or fake its progress", async () => {
        render(SliderButton, {
            props: { label: "Confirm order", type: "submit", "aria-valuenow": 100 },
        });
        const control = slider();
        expect(control.getAttribute("type")).toBe("button");
        expect(control.getAttribute("aria-valuenow")).toBe("0");
    });

    test("blur abandons a partial confirmation and forwards the focus event", async () => {
        const onconfirm = vi.fn(),
            onblur = vi.fn();
        render(SliderButton, { props: { label: "Confirm order", onconfirm, onblur, step: 50 } });
        const control = slider();
        await fireEvent.keyDown(control, { key: "ArrowRight" });
        expect(control.getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.blur(control);
        expect(onblur).toHaveBeenCalledOnce();
        expect(control.getAttribute("aria-valuenow")).toBe("0");
        await fireEvent.keyDown(control, { key: "ArrowRight" });
        expect(onconfirm).not.toHaveBeenCalled();
    });
    test("losing pointer capture cancels a drag and ignores a late release", async () => {
        const onconfirm = vi.fn(),
            onlostpointercapture = vi.fn();
        render(SliderButton, {
            props: { label: "Confirm order", onconfirm, onlostpointercapture },
        });
        const control = slider();
        // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
        control.setPointerCapture = () => {};
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const contact = { pointerId: 9, clientX: 0, clientY: 10, button: 0, isPrimary: true };
        await fireEvent.pointerDown(control, contact);
        await fireEvent.pointerMove(control, { ...contact, clientX: 50 });
        expect(control.getAttribute("aria-valuenow")).toBe("50");
        await fireEvent.lostPointerCapture(control, contact);
        expect(onlostpointercapture).toHaveBeenCalledOnce();
        expect(control.getAttribute("aria-valuenow")).toBe("0");
        await fireEvent.pointerUp(control, { ...contact, clientX: 99 });
        expect(onconfirm).not.toHaveBeenCalled();
    });
});
