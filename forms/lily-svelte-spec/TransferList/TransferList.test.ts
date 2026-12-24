import { render } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./TransferList.svelte";

// Helper to create a Svelte 5 snippet for children content.
function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("TransferList", () => {
    test("renders as a div with the transfer-list class and group role", () => {
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available",
                targetLabel: "Selected",
                source: textSnippet("source"),
                target: textSnippet("target"),
            },
        });

        const root = container.querySelector("div.transfer-list") as HTMLElement;
        expect(root).toBeTruthy();
        expect(root.getAttribute("role")).toBe("group");
        expect(root.getAttribute("aria-label")).toBe("Roles");
    });

    test("renders source section with sourceLabel", () => {
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available roles",
                targetLabel: "Selected roles",
                source: textSnippet("Source content"),
                target: textSnippet("target"),
            },
        });

        const sourceSection = container.querySelector(".transfer-list-source") as HTMLElement;
        expect(sourceSection).toBeTruthy();
        expect(sourceSection.tagName).toBe("SECTION");
        expect(sourceSection.getAttribute("aria-label")).toBe("Available roles");
        expect(sourceSection.textContent).toContain("Source content");
    });

    test("renders target section with targetLabel", () => {
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available roles",
                targetLabel: "Selected roles",
                source: textSnippet("source"),
                target: textSnippet("Target content"),
            },
        });

        const targetSection = container.querySelector(".transfer-list-target") as HTMLElement;
        expect(targetSection).toBeTruthy();
        expect(targetSection.tagName).toBe("SECTION");
        expect(targetSection.getAttribute("aria-label")).toBe("Selected roles");
        expect(targetSection.textContent).toContain("Target content");
    });

    test("renders actions when provided", () => {
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available",
                targetLabel: "Selected",
                source: textSnippet("source"),
                target: textSnippet("target"),
                actions: textSnippet("Move buttons"),
            },
        });

        const actionsRegion = container.querySelector(".transfer-list-actions") as HTMLElement;
        expect(actionsRegion).toBeTruthy();
        expect(actionsRegion.textContent).toContain("Move buttons");
    });

    test("omits actions when not provided", () => {
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available",
                targetLabel: "Selected",
                source: textSnippet("source"),
                target: textSnippet("target"),
            },
        });

        expect(container.querySelector(".transfer-list-actions")).toBeNull();
    });

    test("appends consumer class to base class", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                sourceLabel: "S",
                targetLabel: "T",
                source: textSnippet("s"),
                target: textSnippet("t"),
                class: "extra",
            },
        });

        const root = container.querySelector("div.transfer-list") as HTMLElement;
        expect(root.className).toContain("transfer-list");
        expect(root.className).toContain("extra");
    });
});

describe("TransferList — focus after a move (P75-T6)", () => {
    function setup() {
        const html = (s: string) =>
            (($$anchor: Comment) => {
                const tpl = document.createElement("template");
                tpl.innerHTML = s;
                for (const node of Array.from(tpl.content.childNodes)) $$anchor.before(node);
            }) as any;
        const { container } = render(Subject, {
            props: {
                label: "Roles",
                sourceLabel: "Available",
                targetLabel: "Selected",
                source: html(
                    '<ul role="listbox" tabindex="0" aria-label="Available"><li role="option">Admin</li></ul>',
                ),
                actions: html('<button type="button" data-transfer-to="target">Add</button>'),
                target: html('<ul role="listbox" tabindex="0" aria-label="Selected"></ul>'),
            },
        });
        document.body.appendChild(container);
        return {
            button: container.querySelector<HTMLButtonElement>("[data-transfer-to]")!,
            target: container.querySelector<HTMLElement>('.transfer-list-target [role="listbox"]')!,
        };
    }
    const later = () => new Promise((r) => setTimeout(r, 5));

    test("focus stays on the move button while it still has work", async () => {
        const { button } = setup();
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(button);
    });

    test("a click on anything but a move button moves no focus", async () => {
        const { button, target } = setup();
        target.closest(".transfer-list")!.querySelector("li")!.click();
        button.disabled = true;
        await later();
        expect(document.activeElement).not.toBe(target);
    });

    test("an aria-disabled source button sends focus to the source list", async () => {
        const { button } = setup();
        button.setAttribute("data-transfer-to", "source");
        button.addEventListener("click", () => button.setAttribute("aria-disabled", "true"));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(
            button
                .closest(".transfer-list")!
                .querySelector('.transfer-list-source [role="listbox"]'),
        );
    });

    test("a removed button sends focus to its list", async () => {
        const { button, target } = setup();
        button.addEventListener("click", () => button.remove());
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("focus the consumer moved inside the group is left alone", async () => {
        const { button } = setup();
        const source = button
            .closest(".transfer-list")!
            .querySelector<HTMLElement>('.transfer-list-source [role="listbox"]')!;
        button.addEventListener("click", () => {
            button.disabled = true;
            source.focus();
        });
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(source);
    });

    test("a list with nothing to focus leaves focus where it fell", async () => {
        const { button, target } = setup();
        target.remove();
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        // The component moves focus nowhere. Where a disabled button's focus falls is the platform's: a browser drops it
        // to the body, jsdom may keep it on the button, so either is accepted (the assertion was flaky on body alone).
        expect([button, document.body]).toContain(document.activeElement);
    });

    test("focus follows the items when the move leaves the button disabled", async () => {
        const { button, target } = setup();
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(target);
    });

    test("the action may send focus outside the transfer list", async () => {
        const { button } = setup();
        const other = document.body.appendChild(document.createElement("input"));
        try {
            button.focus();
            button.addEventListener("click", () => {
                button.disabled = true;
                other.focus();
            });
            button.click();
            await later();
            expect(document.activeElement).toBe(other);
        } finally {
            other.remove();
        }
    });
    test("follow focus skips a hidden listbox and finds an available destination control", async () => {
        const { button, target } = setup();
        target.hidden = true;
        const fallback = target.parentElement!.appendChild(document.createElement("button"));
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(fallback);
    });

    test("a listbox can forward focus to its active option without the fallback taking over", async () => {
        const { button, target } = setup();
        const option = target.appendChild(document.createElement("li"));
        option.setAttribute("role", "option");
        option.tabIndex = -1;
        const filter = document.createElement("input");
        target.before(filter);
        target.addEventListener("focus", () => option.focus());
        button.addEventListener("click", () => (button.disabled = true));
        button.focus();
        button.click();
        await later();
        expect(document.activeElement).toBe(option);
    });
});
