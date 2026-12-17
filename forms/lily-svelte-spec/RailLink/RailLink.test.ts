import { render, screen } from "@testing-library/svelte";
import { createRawSnippet, flushSync } from "svelte";
import { describe, expect, test } from "vitest";

import RailLink from "./RailLink.svelte";

describe("RailLink", () => {
    test("is one native link named by its label, the initials decorative", () => {
        render(RailLink, { props: { href: "/roadmaps", label: "Roadmaps", initials: "Ro" } });
        const link = screen.getByRole("link", { name: "Roadmaps" });
        expect(link.getAttribute("class")).toContain("rail-link");
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon")?.getAttribute("aria-hidden")).toBe("true");
        expect(link.querySelector(".rail-link-icon")?.textContent?.trim()).toBe("Ro");
        expect(screen.getAllByRole("link")).toHaveLength(1);
    });

    test("shows the icon in place of initials, and takes a class", () => {
        const icon = createRawSnippet(() => ({ render: () => "<svg></svg>" }));
        render(RailLink, {
            props: { href: "/", label: "Home", initials: "Ho", icon, class: "extra" },
        });
        const holder = screen.getByRole("link").querySelector(".rail-link-icon")!;
        expect(holder.querySelector("svg")).toBeTruthy();
        expect(holder.textContent?.trim()).toBe("");
        expect(screen.getByRole("link").getAttribute("class")).toContain("extra");
    });

    test("current marks the page", () => {
        render(RailLink, { props: { href: "/", label: "Home", current: true } });
        expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
    });

    test("passes attributes to the link", () => {
        render(RailLink, { props: { href: "/", label: "Home", target: "_blank" } });
        expect(screen.getByRole("link").getAttribute("target")).toBe("_blank");
    });
});

describe("RailLink in a compact rail", () => {
    test("reveals its label on focus and Escape hides it", () => {
        document.body.innerHTML = '<nav class="rail-nav" data-state="compact"></nav>';
        render(RailLink, {
            target: document.querySelector("nav")!,
            props: { href: "/reports", label: "Reports" },
        });
        flushSync();
        const link = screen.getByRole("link", { name: "Reports" });
        const tip = document.querySelector<HTMLElement>(".rail-link-tooltip")!;
        link.focus();
        expect(tip.hidden).toBe(false);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hidden).toBe(true);
    });
});
