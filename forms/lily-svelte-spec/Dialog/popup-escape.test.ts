import { render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";

import Dialog from "./Dialog.svelte";
import Drawer from "../Drawer/Drawer.svelte";
import Sheet from "../Sheet/Sheet.svelte";
import FileDialog from "../FileDialog/FileDialog.svelte";
import SlideOutDrawer from "../SlideOutDrawer/SlideOutDrawer.svelte";
import { popupTakesEscape } from "./modal";

// tasks.md P76-T4: a popover="auto" popup open inside a modal takes the first Escape (the browser closes it); the
// modal stays open and closes on the next Escape. jsdom has no Popover API, so ":popover-open" is stubbed.

function popupSnippet(open: boolean) {
    return (($$anchor: Comment) => {
        const popup = document.createElement("div");
        popup.setAttribute("popover", "auto");
        popup.dataset["testOpen"] = String(open);
        $$anchor.before(popup);
    }) as any;
}

const real = Element.prototype.matches;
function stubPopoverOpen() {
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (
        this: Element,
        sel: string,
    ) {
        if (sel === ":popover-open") return (this as HTMLElement).dataset["testOpen"] === "true";
        return real.call(this, sel);
    });
}
afterEach(() => vi.restoreAllMocks());

describe("popupTakesEscape", () => {
    test("true only while a popover inside is open", () => {
        stubPopoverOpen();
        const host = document.createElement("dialog");
        expect(popupTakesEscape(host)).toBe(false);
        const popup = document.createElement("div");
        popup.setAttribute("popover", "auto");
        popup.dataset["testOpen"] = "false";
        host.append(popup);
        expect(popupTakesEscape(host)).toBe(false);
        popup.dataset["testOpen"] = "true";
        expect(popupTakesEscape(host)).toBe(true);
    });

    test("false where :popover-open does not parse", () => {
        const host = document.createElement("dialog");
        const popup = document.createElement("div");
        popup.setAttribute("popover", "auto");
        host.append(popup);
        vi.spyOn(Element.prototype, "matches").mockImplementation(() => {
            throw new SyntaxError("unknown pseudo-class");
        });
        expect(popupTakesEscape(host)).toBe(false);
    });
});

const modals = { Dialog, Drawer, Sheet, FileDialog, SlideOutDrawer } as const;

for (const [name, Subject] of Object.entries(modals)) {
    describe(`${name} with a popup inside`, () => {
        test("Escape with the popup open leaves the modal open", async () => {
            stubPopoverOpen();
            render(Subject as any, {
                props: { label: "M", open: true, children: popupSnippet(true) },
            });
            const modal = screen.getByRole("dialog");
            modal.focus();
            await userEvent.setup().keyboard("{Escape}");
            expect(screen.queryByRole("dialog")).not.toBeNull();
        });

        test("Escape with the popup closed closes the modal", async () => {
            stubPopoverOpen();
            render(Subject as any, {
                props: { label: "M", open: true, children: popupSnippet(false) },
            });
            screen.getByRole("dialog").focus();
            await userEvent.setup().keyboard("{Escape}");
            expect(screen.queryByRole("dialog")).toBeNull();
        });
    });
}
