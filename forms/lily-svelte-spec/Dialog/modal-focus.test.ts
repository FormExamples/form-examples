// modalDialog's focus contract (the Roadmaps audit, 2026-12-16): initial focus skips what cannot take it, moves in even
// where showModal is missing, can be chosen, and returns to a chosen element or to an opener found again by its id.
import { afterEach, describe, expect, test, vi } from "vitest";
import { firstFocusable, isTopModal, modalDialog } from "./modal";

afterEach(() => {
    document.body.innerHTML = "";
});

function dialog(html: string, withShowModal = false): HTMLDialogElement {
    const node = document.createElement("dialog");
    node.innerHTML = html;
    if (!withShowModal) Object.defineProperty(node, "showModal", { value: undefined });
    document.body.append(node);
    return node;
}

function opener(id = "open"): HTMLButtonElement {
    const button = document.createElement("button");
    button.id = id;
    document.body.append(button);
    button.focus();
    return button;
}

// firstFocusable runs once a dialog is open; a closed <dialog> is display: none, so nothing in it can take focus.
function openDialog(html: string): HTMLDialogElement {
    const node = dialog(html);
    node.setAttribute("open", "");
    return node;
}

describe("firstFocusable", () => {
    test("skips disabled, hidden, inert and closed-details content, but not a closed details' summary", () => {
        const node = openDialog(`
            <button disabled>Disabled</button>
            <div hidden><button>Hidden</button></div>
            <div inert><button>Inert</button></div>
            <details><summary>More</summary><button>Inside</button></details>
            <button>Plain</button>`);
        expect(firstFocusable(node)?.textContent).toBe("More");
        node.querySelector("summary")!.remove();
        expect(firstFocusable(node)?.textContent).toBe("Plain");
    });

    test("an autofocus element wins, unless it cannot take focus", () => {
        const node = openDialog(
            '<button>First</button><div hidden><input autofocus aria-label="x"></div>',
        );
        expect(firstFocusable(node)?.textContent).toBe("First");
        node.querySelector("div")!.hidden = false;
        expect(firstFocusable(node)?.localName).toBe("input");
    });
});

describe("modalDialog focus", () => {
    test("a modal dialog moves focus in by script where showModal is missing", () => {
        opener();
        const node = dialog("<div hidden><button>Hidden</button></div><button>OK</button>");
        modalDialog(node, true);
        expect(document.activeElement?.textContent).toBe("OK");
    });

    test("initialFocus chooses the element", () => {
        opener();
        const node = dialog("<button>Delete</button><button>Cancel</button>");
        modalDialog(node, { initialFocus: () => node.querySelectorAll("button")[1] });
        expect(document.activeElement?.textContent).toBe("Cancel");
    });

    test("returnFocus chooses where focus goes on closing", () => {
        opener();
        const other = document.createElement("button");
        document.body.append(other);
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, { returnFocus: other });
        action.destroy();
        expect(document.activeElement).toBe(other);
    });

    test("an opener re-rendered while the dialog was open is found again by its id", () => {
        const first = opener("row-3");
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, true);
        first.remove();
        const again = document.createElement("button");
        again.id = "row-3";
        document.body.append(again);
        action.destroy();
        expect(document.activeElement).toBe(again);
    });

    test("update with options and no modal keeps it modal", () => {
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, { modal: true });
        action.update({});
        expect(node.open).toBe(true);
    });
});

describe("firstFocusable and CSS (P87-T14)", () => {
    test("skips what CSS hides: display none on the control or an ancestor, and visibility hidden", () => {
        const node = openDialog(`
            <button style="display: none">Gone</button>
            <div style="display: none"><button>Under gone</button></div>
            <button style="visibility: hidden">Invisible</button>
            <button>Shown</button>`);
        expect(firstFocusable(node)?.textContent).toBe("Shown");
    });

    test("uses checkVisibility where the browser has it", () => {
        const check = vi.fn(function (this: HTMLElement) {
            return this.textContent !== "Hidden by CSS";
        });
        Object.defineProperty(HTMLElement.prototype, "checkVisibility", {
            value: check,
            configurable: true,
        });
        try {
            const node = openDialog("<button>Hidden by CSS</button><button>Shown</button>");
            expect(firstFocusable(node)?.textContent).toBe("Shown");
            expect(check).toHaveBeenCalledWith({
                visibilityProperty: true,
                checkVisibilityCSS: true,
            });
        } finally {
            delete (HTMLElement.prototype as { checkVisibility?: unknown }).checkVisibility;
        }
    });

    test("nothing in a closed dialog can take focus", () => {
        expect(firstFocusable(dialog("<button>Inside</button>"))).toBeUndefined();
    });
});

describe("isTopModal (P87-T14)", () => {
    test("the last modal opened is on top until it closes, in any order; a plain open dialog does not count", () => {
        const lower = dialog("<button>Lower</button>");
        const upper = dialog("<button>Upper</button>");
        const plain = dialog("<button>Plain</button>");
        expect(isTopModal(lower)).toBe(true);
        const a = modalDialog(lower, true);
        const b = modalDialog(upper, true);
        const c = modalDialog(plain, false);
        expect(isTopModal(upper)).toBe(true);
        expect(isTopModal(lower)).toBe(false);
        a.destroy();
        expect(isTopModal(upper)).toBe(true);
        b.destroy();
        expect(isTopModal(lower)).toBe(true);
        c.destroy();
    });

    test("a modal taken out of the page without closing does not stay on top", () => {
        const lower = dialog("<button>Lower</button>");
        const upper = dialog("<button>Upper</button>");
        const a = modalDialog(lower, true);
        modalDialog(upper, true);
        upper.remove();
        expect(isTopModal(lower)).toBe(true);
        a.destroy();
    });
});

describe("modals beneath the top one are inert (P85-T22)", () => {
    test("the lower modal is inert while another is on top, and gets its own value back", () => {
        const lower = dialog("<button>Lower</button>");
        const upper = dialog("<button>Upper</button>");
        const a = modalDialog(lower, true);
        expect(lower.hasAttribute("inert")).toBe(false);
        const b = modalDialog(upper, true);
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(upper.hasAttribute("inert")).toBe(false);
        b.destroy();
        expect(lower.hasAttribute("inert")).toBe(false);
        a.destroy();
    });

    test("a lower modal that was inert already stays inert, and out-of-order closing restores each", () => {
        const first = dialog("<button>First</button>");
        const second = dialog("<button>Second</button>");
        const third = dialog("<button>Third</button>");
        second.setAttribute("inert", "");
        const a = modalDialog(first, true);
        const b = modalDialog(second, true);
        const c = modalDialog(third, true);
        expect([first, second, third].map((node) => node.hasAttribute("inert"))).toEqual([
            true,
            true,
            false,
        ]);
        a.destroy();
        expect(first.hasAttribute("inert")).toBe(false);
        c.destroy();
        expect(second.hasAttribute("inert")).toBe(true);
        b.destroy();
        expect(second.hasAttribute("inert")).toBe(true);
    });

    test("a lower modal that holds the top one is left alone", () => {
        const outer = dialog("<button>Outer</button>");
        const inner = document.createElement("dialog");
        inner.innerHTML = "<button>Inner</button>";
        Object.defineProperty(inner, "showModal", { value: undefined });
        outer.append(inner);
        const a = modalDialog(outer, true);
        const b = modalDialog(inner, true);
        expect(outer.hasAttribute("inert")).toBe(false);
        b.destroy();
        a.destroy();
    });
});

describe("the opener after a click that did not focus it (Safari)", () => {
    // Open the dialog from inside a click listener, as Svelte does, with focus left on the body.
    function openFrom(target: Element, node: HTMLDialogElement) {
        (document.activeElement as HTMLElement | null)?.blur?.();
        let action: ReturnType<typeof modalDialog> | undefined;
        target.addEventListener("click", () => (action = modalDialog(node, true)), { once: true });
        target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        return action!;
    }

    test("focus returns to the button the click was on, from an element inside it", () => {
        const button = document.createElement("button");
        button.innerHTML = "<span>Open</span>";
        document.body.append(button);
        const node = dialog("<button>Inside</button>");
        const action = openFrom(button.querySelector("span")!, node);
        expect(document.activeElement).not.toBe(button);
        action.destroy();
        expect(document.activeElement).toBe(button);
    });

    test("a click on nothing that takes focus leaves focus where it was", () => {
        const text = document.createElement("p");
        document.body.append(text);
        const node = dialog("<button>Inside</button>");
        const action = openFrom(text, node);
        const inside = document.activeElement;
        action.destroy();
        // No opener to go back to, so focus is not moved.
        expect(document.activeElement).toBe(inside);
    });

    test("opened outside any event, the body stays the opener", () => {
        const node = dialog("<button>Inside</button>");
        const action = modalDialog(node, true);
        const inside = document.activeElement;
        action.destroy();
        expect(document.activeElement).toBe(inside);
    });
});
