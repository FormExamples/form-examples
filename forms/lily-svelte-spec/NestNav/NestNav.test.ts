import { render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, test } from "vitest";
import NestNav from "./NestNav.svelte";
import Fixture from "./NestNavTestHost.svelte";

const button = (name: string) => screen.getByRole("button", { name });
const link = (name: string) => screen.queryByRole("link", { name });

describe("NestNav", () => {
    test("is a named navigation with the base class", () => {
        render(Fixture);
        const nav = screen.getByRole("navigation", { name: "Departments" });
        expect(nav.getAttribute("class")).toContain("nest-nav");
        expect(nav.getAttribute("data-depth")).toBe("0");
    });

    test("shows one level at a time and binds the path", async () => {
        render(Fixture);
        expect(link("All electronics")).toBeNull();
        button("Electronics").click();
        await tick();
        expect(screen.getByRole("status").textContent).toBe("electronics");
        expect(link("All electronics")).not.toBeNull();
        expect(link("Gift cards")).toBeNull();
        expect(document.activeElement).toBe(button("All departments"));
        expect(screen.getByRole("navigation").getAttribute("data-direction")).toBe("forward");
        button("All departments").click();
        await tick();
        expect(screen.getByRole("status").textContent).toBe("");
        expect(link("Gift cards")).not.toBeNull();
        expect(document.activeElement).toBe(button("Electronics"));
    });

    test("follows a path set from outside, without moving focus", async () => {
        const { rerender } = render(Fixture, { props: { path: ["electronics"] } });
        expect(link("All electronics")).not.toBeNull();
        expect(document.activeElement).toBe(document.body);
        await rerender({ path: [] });
        expect(link("All electronics")).toBeNull();
    });

    test("stops listening when removed", () => {
        const { unmount } = render(NestNav, {
            props: { label: "Empty", children: (() => {}) as never },
        });
        expect(() => unmount()).not.toThrow();
    });

    test("keeps the opener linked when a level is reused for a different ID and path", async () => {
        const { rerender } = render(Fixture, { props: { levelId: "old" } });
        const opener = button("Electronics");
        expect(opener.getAttribute("aria-controls")).toBe("old");
        await rerender({ levelId: "revised", value: "devices" });
        await tick();
        expect(opener.getAttribute("aria-controls")).toBe("revised");
        opener.click();
        await tick();
        expect(screen.getByRole("list", { name: "Electronics" }).id).toBe("revised");
        expect(screen.getByRole("status").textContent).toBe("devices");
    });
    test("allows the consumer to veto either direction and restores focus on back", async () => {
        const { rerender } = render(Fixture, { props: { preventOpen: true } });
        const opener = button("Electronics");
        opener.click();
        await tick();
        expect(link("All electronics")).toBeNull();
        await rerender({ preventOpen: false, disabled: true });
        opener.click();
        await tick();
        expect(link("All electronics")).toBeNull();
        await rerender({ disabled: false, preventBack: true });
        opener.click();
        await tick();
        const back = button("All departments");
        back.click();
        await tick();
        expect(link("All electronics")).toBeTruthy();
        await rerender({ preventBack: false });
        back.click();
        await tick();
        expect(link("All electronics")).toBeNull();
        expect(document.activeElement).toBe(opener);
    });

    test("a removed level releases the opener without stealing focus", async () => {
        const { container } = render(Fixture);
        const opener = button("Electronics");
        opener.focus();
        const id = opener.getAttribute("aria-controls")!;
        const list = container.ownerDocument.getElementById(id)!;
        list.remove();
        await tick();
        expect(opener.hasAttribute("aria-controls")).toBe(false);
        expect(opener.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(opener);
    });
});
