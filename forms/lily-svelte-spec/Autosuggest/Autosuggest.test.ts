import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";

import Autosuggest from "./Autosuggest.svelte";
import { flushSync } from "svelte";

const fruit = [
    { value: "apple", label: "Apple" },
    { value: "apricot", label: "Apricot" },
    { value: "avocado", label: "Avocado" },
];

function setup(props: Record<string, unknown> = {}) {
    const result = render(Autosuggest, { props: { label: "Fruit", suggestions: fruit, ...props } });
    const input = screen.getByRole("combobox") as HTMLInputElement;
    const list = result.container.querySelector('[role="listbox"]') as HTMLElement;
    const options = () =>
        Array.from(result.container.querySelectorAll('[role="option"]')) as HTMLElement[];
    return { ...result, input, list, options };
}

async function type(input: HTMLInputElement, text: string) {
    input.focus();
    input.value = text;
    await fireEvent.input(input);
}

describe("Autosuggest", () => {
    test("renders a div root with an input combobox and a hidden listbox", () => {
        const { container, input, list } = setup({ class: "extra" });
        const root = container.querySelector("div.autosuggest") as HTMLElement;
        expect(root.classList.contains("extra")).toBe(true);
        expect(input.getAttribute("aria-label")).toBe("Fruit");
        expect(input.getAttribute("aria-autocomplete")).toBe("list");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(input.getAttribute("aria-controls")).toBe(list.id);
        expect(list.hidden).toBe(true);
    });

    test("typing reports the query and opens the list", async () => {
        const onInput = vi.fn();
        const { input, list } = setup({ onInput });
        await type(input, "ap");
        expect(onInput).toHaveBeenCalledWith("ap");
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(list.hidden).toBe(false);
    });

    test("the list stays closed while there are no suggestions", async () => {
        const { input } = setup({ suggestions: [] });
        await type(input, "zz");
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("ArrowDown and ArrowUp move the highlight, wrapping, via aria-activedescendant", async () => {
        const { input, options } = setup();
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
        expect(options()[0].getAttribute("aria-selected")).toBe("true");
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[1].id);
        await fireEvent.keyDown(input, { key: "ArrowUp" });
        await fireEvent.keyDown(input, { key: "ArrowUp" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[2].id);
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("Home and End jump to the first and last option", async () => {
        const { input, options } = setup();
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        await fireEvent.keyDown(input, { key: "End" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[2].id);
        await fireEvent.keyDown(input, { key: "Home" });
        expect(input.getAttribute("aria-activedescendant")).toBe(options()[0].id);
    });

    test("Enter chooses the highlighted option, fills the input and closes", async () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect });
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onSelect).toHaveBeenCalledWith("apricot");
        expect(input.value).toBe("apricot");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("Escape closes without choosing", async () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect, value: "ap" });
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(input.getAttribute("aria-expanded")).toBe("false");
        expect(onSelect).not.toHaveBeenCalled();
        expect(input.value).toBe("ap");
    });

    test("pressing an option keeps focus in the input (mousedown is cancelled)", async () => {
        const { input, options } = setup();
        await type(input, "a");
        const event = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
        options()[0].dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
    });

    test("clicking an option chooses it; blur closes the list", async () => {
        const onSelect = vi.fn();
        const { input, options } = setup({ onSelect });
        await type(input, "a");
        await fireEvent.click(options()[2]);
        expect(onSelect).toHaveBeenCalledWith("avocado");
        await type(input, "a");
        await fireEvent.blur(input);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("a form reset restores the starting text and closes the list", async () => {
        const form = document.createElement("form");
        document.body.appendChild(form);
        const { container } = render(Autosuggest, {
            target: form,
            props: { label: "Fruit", suggestions: fruit, value: "init" },
        });
        const input = container.querySelector("input") as HTMLInputElement;
        await type(input, "chg");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(input.value).toBe("init");
        await fireEvent.keyDown(input, { key: "Escape" });
        form.remove();
    });

    test("keys it does not handle keep their native behaviour (Tab, typing)", async () => {
        const { input } = setup();
        for (const key of ["Tab", "a"]) {
            const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
            input.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
    });

    // The guards: a key the component does not act on is left to the input (not prevented) and changes nothing.
    function press(input: HTMLInputElement, key: string, init: KeyboardEventInit = {}) {
        const event = new KeyboardEvent("keydown", {
            key,
            bubbles: true,
            cancelable: true,
            ...init,
        });
        input.dispatchEvent(event);
        return event;
    }

    test("keys typed while an input method is composing belong to it, not the list", async () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect });
        await type(input, "a");
        expect(input.getAttribute("aria-expanded")).toBe("true");
        for (const init of [{ isComposing: true }, { keyCode: 229 }])
            for (const key of ["ArrowDown", "Enter", "Escape"])
                expect(press(input, key, init).defaultPrevented).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
        expect(onSelect).not.toHaveBeenCalled();
    });

    test("while the list is closed, Home, End, Enter, Escape and Alt+ArrowUp keep their editing meaning", () => {
        const { input } = setup();
        for (const [key, init] of [
            ["Home"],
            ["End"],
            ["Enter"],
            ["Escape"],
            ["ArrowUp", { altKey: true }],
        ] as const)
            expect(press(input, key, init).defaultPrevented).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("with no suggestions the arrow keys do nothing", () => {
        const { input } = setup({ suggestions: [] });
        expect(press(input, "ArrowDown").defaultPrevented).toBe(false);
        expect(press(input, "ArrowUp").defaultPrevented).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("Enter with the list open but nothing highlighted is left to the form", async () => {
        const onSelect = vi.fn();
        const { input } = setup({ onSelect });
        await type(input, "a");
        expect(press(input, "Enter").defaultPrevented).toBe(false);
        expect(onSelect).not.toHaveBeenCalled();
    });

    test("Alt+ArrowDown on an open list does not move the highlight", async () => {
        const { input } = setup();
        await type(input, "a");
        expect(press(input, "ArrowDown", { altKey: true }).defaultPrevented).toBe(false);
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("Enter ignores a stale highlight index after suggestions shrink", async () => {
        const onSelect = vi.fn();
        const { input, rerender } = setup({ onSelect });
        await fireEvent.keyDown(input, { key: "ArrowDown" });
        await fireEvent.keyDown(input, { key: "End" });
        await rerender({ label: "Fruit", suggestions: [fruit[0]], onSelect });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onSelect).not.toHaveBeenCalled();
    });
});

describe("Autosuggest and modifier keys", () => {
    // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.
    test("leaves Alt, Ctrl and Meta to the browser", () => {
        const { container } = render(Autosuggest, {
            props: { label: "L", suggestions: [{ value: "a", label: "A" }] },
        });
        const el = container.querySelector("input")!;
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
        for (const modifier of ["ctrlKey", "metaKey"])
            expect(press("ArrowDown", { [modifier]: true })).toBe(false);
        expect(press("ArrowDown")).toBe(true);
        flushSync();
        expect(press("Home", { altKey: true })).toBe(false);
        expect(press("Home")).toBe(true);
    });
});

test("labelledBy names the suggestion list as it names the field (tasks.md P85-T24)", () => {
    const { container } = render(Autosuggest, { props: { labelledBy: "heading" } });
    const list = container.querySelector('[role="listbox"]')!;
    expect(list.getAttribute("aria-labelledby")).toBe("heading");
    expect(list.hasAttribute("aria-label")).toBe(false);
});

test.each(["app", "a"])(
    "a fresh query %s entered during reset keeps the new suggestions open",
    async (query) => {
        const form = document.createElement("form");
        document.body.append(form);
        try {
            const { container } = render(Autosuggest, {
                target: form,
                props: { label: "Fruit", value: "a", suggestions: fruit },
            });
            const input = container.querySelector("input")!;
            await fireEvent.input(input, { target: { value: "previous" } });
            form.reset();
            await fireEvent.input(input, { target: { value: query } });
            await fireEvent.keyDown(input, { key: "ArrowDown" });
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(input.value).toBe(query);
            expect(input.getAttribute("aria-expanded")).toBe("true");
            expect(input.hasAttribute("aria-activedescendant")).toBe(true);
        } finally {
            form.remove();
        }
    },
);

test.each(["Enter", "ArrowDown", "click", "cancel"])(
    "a reset just before %s discards only the old highlight",
    async (action) => {
        const form = document.createElement("form");
        document.body.append(form);
        try {
            const onSelect = vi.fn();
            render(Autosuggest, {
                target: form,
                props: { label: "Fruit", suggestions: fruit, value: "a", onSelect },
            });
            const input = form.querySelector("input")!;
            const press = (key: string) =>
                input.dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
            input.value = "old";
            input.dispatchEvent(new Event("input", { bubbles: true }));
            press("ArrowDown");
            await Promise.resolve();
            if (action === "cancel")
                form.addEventListener("reset", (event) => event.preventDefault());
            form.reset();
            if (action === "click")
                form.querySelectorAll<HTMLElement>('[role="option"]')[1].click();
            else if (action === "ArrowDown") press("ArrowDown");
            else press("Enter");
            await new Promise((resolve) => setTimeout(resolve, 0));

            if (action === "cancel" || action === "click") {
                const choice = action === "cancel" ? "apple" : "apricot";
                expect(onSelect).toHaveBeenCalledExactlyOnceWith(choice);
                expect(input.value).toBe(choice);
                return;
            }
            expect(onSelect).not.toHaveBeenCalled();
            expect(input.value).toBe("a");
            expect(input.getAttribute("aria-expanded")).toBe(String(action === "ArrowDown"));
            expect(input.getAttribute("aria-activedescendant")).toBe(
                action === "ArrowDown" ? form.querySelector('[role="option"]')!.id : null,
            );
        } finally {
            form.remove();
        }
    },
);
