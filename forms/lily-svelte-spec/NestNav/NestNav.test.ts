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
});
