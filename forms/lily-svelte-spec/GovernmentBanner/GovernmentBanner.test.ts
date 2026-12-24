import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./GovernmentBanner.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

const baseProps = {
    label: "Official government website",
    headerText: "An official website of the United States government",
    expandLabel: "Here's how you know",
};

describe("GovernmentBanner", () => {
    test("renders as an aside with the government-banner class", () => {
        const { container } = render(Subject, { props: { ...baseProps } });

        const root = container.querySelector("aside.government-banner") as HTMLElement;
        expect(root).toBeTruthy();
    });

    test("applies aria-label and renders header text", () => {
        const { container } = render(Subject, { props: { ...baseProps } });

        const aside = container.querySelector("aside") as HTMLElement;
        expect(aside.getAttribute("aria-label")).toBe("Official government website");
        expect(aside.textContent).toContain("An official website of the United States government");
    });

    test("renders a toggle button with expand label and aria-expanded false by default", () => {
        render(Subject, { props: { ...baseProps } });

        const button = screen.getByRole("button", { name: "Here's how you know" });
        expect(button).toBeTruthy();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    test("aria-controls points to a panel id matching the panel element", () => {
        const { container } = render(Subject, { props: { ...baseProps } });

        const button = container.querySelector("button.government-banner-toggle") as HTMLElement;
        const panel = container.querySelector("div.government-banner-details") as HTMLElement;
        const controls = button.getAttribute("aria-controls");
        expect(controls).toBeTruthy();
        expect(panel.getAttribute("id")).toBe(controls);
    });

    test("hides the panel when not expanded", () => {
        const { container } = render(Subject, { props: { ...baseProps } });

        const panel = container.querySelector("div.government-banner-details") as HTMLElement;
        expect(panel.hasAttribute("hidden")).toBe(true);
    });

    test("shows the panel when expanded", () => {
        const { container } = render(Subject, { props: { ...baseProps, expanded: true } });

        const panel = container.querySelector("div.government-banner-details") as HTMLElement;
        expect(panel.hasAttribute("hidden")).toBe(false);
    });

    test("invokes ontoggle with the next expanded state", async () => {
        const user: UserEvent = userEvent.setup();
        const handleToggle = vi.fn();
        render(Subject, { props: { ...baseProps, ontoggle: handleToggle } });

        await user.click(screen.getByRole("button"));
        expect(handleToggle).toHaveBeenCalledWith(true);
    });

    test("renders children inside the details panel", () => {
        const { container } = render(Subject, {
            props: {
                ...baseProps,
                expanded: true,
                children: textSnippet("Why this matters"),
            },
        });

        const panel = container.querySelector("div.government-banner-details") as HTMLElement;
        expect(panel.textContent).toContain("Why this matters");
    });

    test("appends consumer class to base class", () => {
        const { container } = render(Subject, { props: { ...baseProps, class: "extra" } });

        const root = container.querySelector("aside") as HTMLElement;
        expect(root.className).toContain("government-banner");
        expect(root.className).toContain("extra");
    });

    test("accepts a consumer-supplied panelId", () => {
        const { container } = render(Subject, { props: { ...baseProps, panelId: "fixed-panel" } });

        const panel = container.querySelector("div.government-banner-details") as HTMLElement;
        const button = container.querySelector("button.government-banner-toggle") as HTMLElement;
        expect(panel.getAttribute("id")).toBe("fixed-panel");
        expect(button.getAttribute("aria-controls")).toBe("fixed-panel");
    });
});

describe("GovernmentBanner opens itself (P54-T1)", () => {
    test("with no handler the toggle opens and closes the details, and ontoggle hears the new state", async () => {
        const heard: boolean[] = [];
        const { container } = render(Subject, {
            props: {
                label: "Official",
                headerText: "An official website",
                expandLabel: "Here's how you know",
                ontoggle: (open: boolean) => heard.push(open),
            },
        });
        const button = container.querySelector("button")!;
        const details = container.querySelector(".government-banner-details") as HTMLElement;
        expect(details.hidden).toBe(true);
        await fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(details.hidden).toBe(false);
        await fireEvent.click(button);
        expect(details.hidden).toBe(true);
        expect(heard).toEqual([true, false]);
    });

    test("blank panel IDs are unique and each toggle controls its own panel", async () => {
        const first = render(Subject, { props: { ...baseProps, panelId: "   " } });
        const second = render(Subject, { props: { ...baseProps, panelId: "   " } });
        const ids = [first, second].map(({ container }) => {
            const id = container.querySelector("button")!.getAttribute("aria-controls")!;
            expect(id.trim()).toBeTruthy();
            expect(document.getElementById(id)).toBe(
                container.querySelector(".government-banner-details"),
            );
            return id;
        });
        expect(ids[0]).not.toBe(ids[1]);
        await first.rerender({ panelId: "  official  " });
        expect(first.container.querySelector("button")!.getAttribute("aria-controls")).toBe(
            "official",
        );
        expect(second.container.querySelector("button")!.getAttribute("aria-controls")).toBe(
            ids[1],
        );
    });
    test("an unavailable disclosure remains focusable but does not change state", async () => {
        const ontoggle = vi.fn();
        const { rerender } = render(Subject, {
            props: { ...baseProps, ontoggle, "aria-disabled": true },
        });
        const button = screen.getByRole("button");
        const user = userEvent.setup();
        button.focus();
        await user.keyboard("{Enter} ");
        await user.click(button);
        expect(document.activeElement).toBe(button);
        expect(ontoggle).not.toHaveBeenCalled();
        expect(button.getAttribute("aria-expanded")).toBe("false");
        await rerender({ "aria-disabled": "false" });
        await user.keyboard("{Enter}");
        expect(ontoggle).toHaveBeenCalledWith(true);
    });
});
