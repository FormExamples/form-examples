// Which options the keyboard can reach: nested listboxes, hidden and disabled options, editors and late changes.
import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import Listbox from "./Listbox.svelte";
import { optionTabStop } from "./option-tab-stop";

afterEach(() => vi.unstubAllGlobals());

const html = (markup: string) => createRawSnippet(() => ({ render: () => `<div>${markup}</div>` }));
const option = (text: string, attributes = "") => `<div role="option" ${attributes}>${text}</div>`;

function setup(markup: string, props: Record<string, unknown> = {}) {
    const { container } = render(Listbox as unknown as Component, {
        props: { label: "Fruit", children: html(markup), ...props } as Record<string, unknown>,
    });
    const root = container.querySelector<HTMLElement>('[role="listbox"]')!;
    const named = (text: string) =>
        [...root.querySelectorAll<HTMLElement>('[role="option"]')].find(
            (o) => o.textContent === text,
        )!;
    return { root, named };
}
const press = (target: Element, key: string, init = {}) =>
    fireEvent.keyDown(target, { key, ...init });

describe("roving focus", () => {
    test("hidden, inert, disabled and nested options are passed over", async () => {
        const { root, named } = setup(
            option("Apple") +
                option("Hidden", "hidden") +
                `<div inert>${option("Inert")}</div>` +
                '<button role="option" disabled>Disabled</button>' +
                `<div role="listbox">${option("Nested")}</div>` +
                option("Banana"),
        );
        named("Apple").focus();
        await press(named("Apple"), "ArrowDown");
        expect(document.activeElement).toBe(named("Banana"));
        // A key inside the nested listbox is its own.
        expect(await press(named("Nested"), "ArrowDown")).toBe(true);
        expect(root.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    });

    test("keys in an editor inside an option, and with a modifier, are left alone", async () => {
        const { root, named } = setup(`<div role="option">Edit<input /></div>${option("Banana")}`);
        expect(await press(root.querySelector("input")!, "ArrowDown")).toBe(true);
        expect(await press(named("Banana"), "ArrowDown", { altKey: true })).toBe(true);
        expect(await press(named("Banana"), "ArrowDown", { metaKey: true })).toBe(true);
        expect(await press(named("Banana"), "ArrowDown", { ctrlKey: true })).toBe(true);
    });

    test("an option added since the last render is found by the next key", async () => {
        const { root, named } = setup(option("Apple"));
        named("Apple").focus();
        root.firstElementChild!.insertAdjacentHTML("beforeend", option("Banana"));
        await press(named("Apple"), "ArrowDown");
        expect(document.activeElement).toBe(named("Banana"));
    });

    test("without MutationObserver each key reads the options again", async () => {
        vi.stubGlobal("MutationObserver", undefined);
        const { root, named } = setup(option("Apple"));
        root.firstElementChild!.insertAdjacentHTML("beforeend", option("Banana", 'tabindex="-1"'));
        named("Apple").focus();
        await press(named("Apple"), "ArrowDown");
        expect(document.activeElement).toBe(named("Banana"));
    });

    test("a key on the listbox itself, with no option focused, does not throw", async () => {
        const { root } = setup("");
        expect(await press(root, "ArrowDown")).toBeTypeOf("boolean");
        await press(root, "Enter");
        await press(root, "Escape");
        await press(root, "Tab");
    });
});

describe("active descendant", () => {
    const active = (root: HTMLElement) => root.getAttribute("aria-activedescendant");
    const props = { navigation: "active-descendant", typeahead: true };

    test("the active option is named by its id, and by nothing when it has none", async () => {
        const { root } = setup(option("Apple", 'id="apple"') + option("Banana"), {
            ...props,
            activeIndex: 0,
        });
        expect(active(root)).toBe("apple");
        await press(root, "ArrowDown");
        expect(active(root)).toBeNull();
    });

    test("from an active option that has since been hidden, the arrows go to its neighbours", async () => {
        const markup = (hidden: string) =>
            option("Apple", 'id="apple"') +
            option("Banana", `id="banana" ${hidden}`) +
            option("Cherry", 'id="cherry"');
        const down = setup(markup("hidden"), { ...props, activeIndex: 1 });
        await press(down.root, "ArrowDown");
        expect(active(down.root)).toBe("cherry");
        const up = setup(markup("hidden"), { ...props, activeIndex: 1 });
        await press(up.root, "ArrowUp");
        expect(active(up.root)).toBe("apple");
        // Past the last option that is left.
        const last = setup(option("Apple", 'id="apple"') + option("Banana", "hidden"), {
            ...props,
            activeIndex: 1,
        });
        await press(last.root, "ArrowUp");
        expect(active(last.root)).toBe("apple");
    });

    test("a disabled option is not activated; an enabled one is, by its place among all options", async () => {
        const onActivate = vi.fn();
        const { root } = setup(
            option("Hidden", "hidden") + option("Apple", 'aria-disabled="true"') + option("Banana"),
            { ...props, onActivate },
        );
        await press(root, "Enter");
        await press(root, "ArrowDown");
        await press(root, "Enter");
        expect(onActivate).not.toHaveBeenCalled();
        await press(root, "ArrowDown");
        await press(root, "Enter");
        expect(onActivate).toHaveBeenCalledExactlyOnceWith(2);
    });

    test("an empty listbox keeps no active option, whatever the key", async () => {
        const onEscape = vi.fn();
        const onTabOut = vi.fn();
        const { root } = setup("", { ...props, activeIndex: 3, onEscape, onTabOut });
        for (const key of ["End", "ArrowDown", "Enter", "a", "Escape", "Tab"])
            await press(root, key);
        expect(active(root)).toBeNull();
        expect(onEscape).toHaveBeenCalledOnce();
        expect(onTabOut).toHaveBeenCalledOnce();
    });

    test("typeahead uses the accessible label, then the text", async () => {
        const { root } = setup(
            option("Apple", 'id="apple"') +
                option("x", 'id="banana" aria-label="Banana"') +
                option("", 'id="empty"'),
            props,
        );
        await press(root, "b");
        expect(active(root)).toBe("banana");
    });

    test("a renamed option is found by the next typed letter", async () => {
        const { root, named } = setup(
            option("Apple", 'id="apple"') + option("Pear", 'id="pear"'),
            props,
        );
        named("Pear").firstChild!.textContent = "Mango";
        await press(root, "m");
        expect(active(root)).toBe("pear");
    });

    test("in a shadow tree the tree's focus is read", async () => {
        const host = document.createElement("div");
        document.body.append(host);
        const shadow = host.attachShadow({ mode: "open" });
        const target = document.createElement("div");
        shadow.append(target);
        render(Listbox as unknown as Component, {
            target,
            props: { label: "Fruit", children: html(option("Apple") + option("Banana")) } as Record<
                string,
                unknown
            >,
        });
        const [apple, banana] = shadow.querySelectorAll<HTMLElement>('[role="option"]');
        // Nothing in the tree has focus yet: the arrow goes to the first option.
        await press(apple, "ArrowDown");
        expect(shadow.activeElement).toBe(apple);
        await press(apple, "ArrowDown");
        expect(shadow.activeElement).toBe(banana);
        host.remove();
    });
});

test("a new element type keeps the keyboard working", async () => {
    const { container, rerender } = render(Listbox as unknown as Component, {
        props: { label: "Fruit", children: html(option("Apple") + option("Banana")) } as Record<
            string,
            unknown
        >,
    });
    await rerender({ as: "section" });
    const root = container.querySelector<HTMLElement>("section")!;
    const [apple, banana] = root.querySelectorAll<HTMLElement>('[role="option"]');
    apple.focus();
    await press(apple, "ArrowDown");
    expect(document.activeElement).toBe(banana);
});

test("an empty element type renders nothing and does not throw", () => {
    const { container } = render(Listbox as unknown as Component, {
        props: { label: "Fruit", as: "", children: html(option("Apple")) } as Record<
            string,
            unknown
        >,
    });
    expect(container.querySelector('[role="listbox"]')).toBeNull();
});

test("optionTabStop: the first option to take focus becomes the tab stop when there was none", () => {
    const root = document.createElement("div");
    root.innerHTML = option("Apple", 'tabindex="-1"');
    document.body.append(root);
    const apple = root.firstElementChild as HTMLElement;
    const stop = optionTabStop(root);
    // Every option was unavailable at the last sync, so none was chosen.
    stop.sync(new Set([apple]), [], new Map([[apple, 0]]));
    expect(apple.tabIndex).toBe(-1);
    apple.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(apple.tabIndex).toBe(0);
    stop.destroy();
    expect(apple.getAttribute("tabindex")).toBe("-1");
    root.remove();
});
