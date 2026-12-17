import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, test } from "vitest";

import RailNav from "./RailNav.svelte";
import Host from "./RailNavTestHost.svelte";

const nav = () => screen.getByRole("navigation", { name: "Main" });
const tips = () =>
    Array.from(
        document.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"),
    ).filter((el) => !el.hidden);

describe("RailNav", () => {
    test("is a named navigation, expanded, with a fold button", () => {
        render(Host);
        expect(nav().getAttribute("class")).toContain("rail-nav");
        expect(nav().getAttribute("data-state")).toBe("expanded");
        expect(screen.getByRole("button", { name: "Collapse navigation" })).toBeTruthy();
    });

    test("the fold button folds and expands, changes its name and keeps focus", async () => {
        const user = userEvent.setup();
        render(Host);
        const button = screen.getByRole("button", { name: "Collapse navigation" });
        await user.tab();
        await user.keyboard("{Enter}");
        expect(nav().getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
        await user.keyboard(" ");
        expect(nav().getAttribute("data-state")).toBe("expanded");
        expect(document.activeElement).toBe(button);
    });

    test("the application can set the state", async () => {
        const user = userEvent.setup();
        render(Host, { props: { expanded: false } });
        expect(nav().getAttribute("data-state")).toBe("compact");
        await user.click(screen.getByRole("button", { name: "Search" }));
        expect(nav().getAttribute("data-state")).toBe("expanded");
    });

    test("without collapsible there is no fold button", () => {
        render(Host, { props: { collapsible: false } });
        expect(screen.queryByRole("button", { name: "Collapse navigation" })).toBeNull();
        expect(nav().getAttribute("data-state")).toBe("expanded");
    });

    test("compact: each link keeps its name and reveals its label on focus; Escape hides it", async () => {
        const user = userEvent.setup();
        render(Host, { props: { expanded: false } });
        const link = screen.getByRole("link", { name: "Roadmaps" });
        expect(tips()).toHaveLength(0);
        link.focus();
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("link", { name: "Reports" }));
        expect(tips().map((el) => el.textContent?.trim())).toEqual(["Reports"]);
        await user.keyboard("{Escape}");
        expect(tips()).toHaveLength(0);
    });

    test("expanded: nothing is revealed", async () => {
        const user = userEvent.setup();
        render(Host);
        await user.tab();
        await user.tab();
        expect(tips()).toHaveLength(0);
    });
});

describe("RailNav fold button icon", () => {
    test("is decorative, beside the button's own text", () => {
        render(RailNav, {
            props: {
                label: "Main",
                class: "extra",
                expandLabel: "Expand navigation",
                collapseLabel: "Collapse navigation",
                icon: createRawSnippet(() => ({ render: () => "<svg></svg>" })),
                children: createRawSnippet(() => ({ render: () => "<ul></ul>" })),
            },
        });
        const button = screen.getByRole("button", { name: "Collapse navigation" });
        expect(button.querySelector(".rail-nav-toggle-icon")?.getAttribute("aria-hidden")).toBe(
            "true",
        );
        expect(nav().getAttribute("class")).toContain("extra");
    });
});
