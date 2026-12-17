import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./TabBar.svelte";

function tabsSnippet() {
    return (($anchor: Comment) => {
        const tab1 = document.createElement("button");
        tab1.setAttribute("role", "tab");
        tab1.setAttribute("tabindex", "-1");
        tab1.textContent = "General";
        const tab2 = document.createElement("button");
        tab2.setAttribute("role", "tab");
        tab2.setAttribute("tabindex", "-1");
        tab2.textContent = "Advanced";
        $anchor.before(tab1, tab2);
    }) as any;
}

describe("TabBar", () => {
    test("renders a tablist", () => {
        render(Subject, { props: { label: "Settings", children: tabsSnippet() } });
        expect(screen.getByRole("tablist")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Settings", children: tabsSnippet() } });
        expect(screen.getByRole("tablist").getAttribute("aria-label")).toBe("Settings");
    });

    test("renders children", () => {
        render(Subject, { props: { label: "Settings", children: tabsSnippet() } });
        expect(screen.getByText("General")).toBeTruthy();
        expect(screen.getByText("Advanced")).toBeTruthy();
    });

    test("arrow right navigates to next tab", () => {
        render(Subject, { props: { label: "Settings", children: tabsSnippet() } });
        const tabs = screen.getAllByRole("tab");
        tabs[0].focus();
        tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(tabs[1]);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "S", "data-testid": "tbar", children: tabsSnippet() } });
        expect(screen.getByTestId("tbar")).toBeTruthy();
    });

    // tasks.md P50-T25: the shared tabs keys.
    function threeTabs(disabledMiddle = false) {
        return (($anchor: Comment) => {
            const tabs = ["One", "Two", "Three"].map((name, i) => {
                const tab = document.createElement("button");
                tab.setAttribute("role", "tab");
                tab.setAttribute("tabindex", i === 0 ? "0" : "-1");
                tab.textContent = name;
                if (disabledMiddle && i === 1) tab.disabled = true;
                return tab;
            });
            $anchor.before(...tabs);
        }) as any;
    }
    const key = (el: Element, k: string) =>
        el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

    test("arrows wrap, Home and End jump, and a disabled tab is passed over", () => {
        render(Subject, { props: { label: "Settings", children: threeTabs(true) } });
        const [one, , three] = screen.getAllByRole("tab");
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(three);
        key(three, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "End");
        expect(document.activeElement).toBe(three);
        key(three, "Home");
        expect(document.activeElement).toBe(one);
        expect(one.getAttribute("tabindex")).toBe("0");
    });

    test("right-to-left swaps the arrows", () => {
        render(Subject, {
            props: { label: "Settings", children: threeTabs(), style: "direction: rtl" },
        });
        const [one, two] = screen.getAllByRole("tab");
        one.focus();
        key(one, "ArrowLeft");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowRight");
        expect(document.activeElement).toBe(one);
    });

    test("a vertical tab bar moves on Up and Down, not Left and Right", () => {
        render(Subject, {
            props: { label: "Settings", children: threeTabs(), "aria-orientation": "vertical" },
        });
        const [one, two] = screen.getAllByRole("tab");
        one.focus();
        key(one, "ArrowRight");
        expect(document.activeElement).toBe(one);
        key(one, "ArrowDown");
        expect(document.activeElement).toBe(two);
        key(two, "ArrowUp");
        expect(document.activeElement).toBe(one);
    });
});
