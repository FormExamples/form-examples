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
        // Taken out of the page as Svelte does, since a closed dialog still in the page is part of the page behind the
        // fallback modals (P96-T22).
        first.remove();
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

describe("a fallback modal inside a shadow root (P96-T54)", () => {
    // A web component on the page whose shadow root holds the modal beside other shadow content.
    function component() {
        document.body.innerHTML = "<main><button>Behind</button></main><x-host></x-host>";
        const host = document.body.querySelector("x-host")!;
        const shadow = host.attachShadow({ mode: "open" });
        shadow.innerHTML = "<p>Shadow text</p>";
        const node = document.createElement("dialog");
        node.innerHTML = "<button>OK</button>";
        Object.defineProperty(node, "showModal", { value: undefined });
        shadow.append(node);
        return {
            main: document.body.querySelector("main")!,
            host,
            text: shadow.querySelector("p")!,
            node,
        };
    }

    test("the page around the component and its other shadow content are inert, and restored", () => {
        const { main, host, text, node } = component();
        const action = modalDialog(node, true);
        expect(main.hasAttribute("inert")).toBe(true);
        expect(main.getAttribute("aria-hidden")).toBe("true");
        expect(text.hasAttribute("inert")).toBe(true);
        // The path to the modal stays reachable.
        expect(host.hasAttribute("inert")).toBe(false);
        expect(node.hasAttribute("inert")).toBe(false);
        action.destroy();
        expect(main.hasAttribute("inert")).toBe(false);
        expect(main.hasAttribute("aria-hidden")).toBe(false);
        expect(text.hasAttribute("inert")).toBe(false);
    });
});

describe("the page behind a fallback modal (P96-T22)", () => {
    // The page: one element with no values of its own, one with aria-hidden="false" and one already inert.
    function page() {
        document.body.innerHTML =
            '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>';
        return [...document.body.children];
    }
    const state = (els: Element[]) =>
        els.map((el) => [el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);
    const own = [
        [false, null],
        [false, "false"],
        [true, null],
    ];
    const hidden = [
        [true, "true"],
        [true, "true"],
        [true, "true"],
    ];

    test("is inert and aria-hidden while the modal is open, and gets its own values back", () => {
        const els = page();
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, true);
        expect(state(els)).toEqual(hidden);
        expect(node.hasAttribute("inert")).toBe(false);
        expect(node.hasAttribute("aria-hidden")).toBe(false);
        action.destroy();
        expect(state(els)).toEqual(own);
    });

    test("out of order: the lower modal removed first leaves the page hidden; the last close restores it", () => {
        const els = page();
        const lower = dialog("<button>Lower</button>");
        const upper = dialog("<button>Upper</button>");
        const a = modalDialog(lower, true);
        const b = modalDialog(upper, true);
        expect(state(els)).toEqual(hidden);
        // The stack's own inert guards the lower modal; the page's aria-hidden is not put on it.
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        lower.remove();
        a.destroy();
        expect(state(els)).toEqual(hidden);
        expect(upper.hasAttribute("inert")).toBe(false);
        b.destroy();
        expect(state(els)).toEqual(own);
    });

    test("out of order with both still in the page: the lower closed first is not hidden by the upper", () => {
        const els = page();
        const lower = dialog("<button>Lower</button>");
        const upper = dialog("<button>Upper</button>");
        const a = modalDialog(lower, true);
        const b = modalDialog(upper, true);
        a.destroy();
        expect(state(els)).toEqual(hidden);
        // Closed, the lower dialog is part of the page behind the upper one now.
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(lower.getAttribute("aria-hidden")).toBe("true");
        b.destroy();
        expect(state(els)).toEqual(own);
        expect(lower.hasAttribute("inert")).toBe(false);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
    });

    test("in order: closing the upper keeps the page hidden behind the lower", () => {
        const els = page();
        const a = modalDialog(dialog("<button>Lower</button>"), true);
        const b = modalDialog(dialog("<button>Upper</button>"), true);
        b.destroy();
        expect(state(els)).toEqual(hidden);
        a.destroy();
        expect(state(els)).toEqual(own);
    });

    test("the path to a modal nested in the page stays open; its siblings at every level are hidden", () => {
        document.body.innerHTML =
            '<header></header><div id="app"><p>Text</p><section id="host"></section></div>';
        const node = dialog("<button>OK</button>");
        document.getElementById("host")!.append(node);
        const action = modalDialog(node, true);
        const at = (selector: string) =>
            document.querySelector(selector)!.getAttribute("aria-hidden");
        expect([at("header"), at("p"), at("#app"), at("#host")]).toEqual([
            "true",
            "true",
            null,
            null,
        ]);
        action.destroy();
        expect([at("header"), at("p")]).toEqual([null, null]);
    });

    test("a modal outside <body>, a child of <html>, hides the whole body", () => {
        const els = page();
        const node = dialog("<button>OK</button>");
        document.documentElement.append(node);
        const action = modalDialog(node, true);
        try {
            expect(document.body.hasAttribute("inert")).toBe(true);
            expect(document.body.getAttribute("aria-hidden")).toBe("true");
            expect(node.hasAttribute("inert")).toBe(false);
            action.destroy();
            expect(document.body.hasAttribute("inert")).toBe(false);
            expect(document.body.hasAttribute("aria-hidden")).toBe(false);
            expect(state(els)).toEqual(own);
        } finally {
            node.remove();
        }
    });

    test("a native modal leaves the page to the browser", () => {
        const els = page();
        const node = dialog("<button>OK</button>", true);
        (node as unknown as { showModal: () => void }).showModal = () =>
            node.setAttribute("open", "");
        const action = modalDialog(node, true);
        expect(state(els)).toEqual(own);
        action.destroy();
    });

    test("a non-modal dialog leaves the page alone", () => {
        const els = page();
        const action = modalDialog(dialog("<button>OK</button>"), false);
        expect(state(els)).toEqual(own);
        action.destroy();
    });
});

describe("two modals that close at once (tasks.md P85-T18)", () => {
    /** A form opened from the page, and a confirmation opened from a field inside it. */
    function both() {
        const edit = opener("edit");
        const form = dialog("<input aria-label='Name'>");
        const lower = modalDialog(form, true);
        form.querySelector("input")!.focus();
        const question = dialog("<button>Discard changes</button>");
        const upper = modalDialog(question, true);
        return { edit, form, lower, question, upper };
    }

    test("the form's cleanup first: focus goes to what opened the form, not to the page", () => {
        const { edit, form, lower, question, upper } = both();
        form.remove();
        lower.destroy();
        question.remove();
        upper.destroy();
        expect(document.activeElement).toBe(edit);
    });

    test("the confirmation's cleanup first", () => {
        const { edit, form, lower, question, upper } = both();
        question.remove();
        upper.destroy();
        form.remove();
        lower.destroy();
        expect(document.activeElement).toBe(edit);
    });

    test("an opener that is gone and was in no dialog leaves focus alone", () => {
        const gone = opener("");
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, true);
        gone.remove();
        node.remove();
        action.destroy();
        expect(document.activeElement).toBe(document.body);
    });

    test("an opener in a dialog this module did not open leaves focus alone", () => {
        const other = dialog("<button>Open</button>");
        other.setAttribute("open", "");
        other.querySelector("button")!.focus();
        const node = dialog("<button>OK</button>");
        const action = modalDialog(node, true);
        other.remove();
        node.remove();
        action.destroy();
        expect(document.activeElement).toBe(document.body);
    });

    test("two dialogs opened from inside each other, gone together, end the search", () => {
        const page = opener("page");
        const first = dialog("<button>Open the second</button>");
        const firstAction = modalDialog(first, true);
        first.querySelector("button")!.focus();
        const second = dialog("<button>Open the first again</button>");
        const secondAction = modalDialog(second, true);
        // The first stays in the page between openings, as TimeoutDialog does, and is opened again from the second.
        second.querySelector("button")!.focus();
        firstAction.destroy();
        second.querySelector("button")!.focus();
        const again = modalDialog(first, true);
        first.remove();
        second.remove();
        again.destroy();
        secondAction.destroy();
        expect(document.activeElement).toBe(document.body);
        expect(page.isConnected).toBe(true);
    });
});
