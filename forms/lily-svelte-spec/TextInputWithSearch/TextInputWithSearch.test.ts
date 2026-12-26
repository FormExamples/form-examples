import { render, screen } from "@testing-library/svelte";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import type { Component } from "svelte";

import Tested from "./TextInputWithSearch.svelte";

// These tests leave required props out on purpose, to prove what the component does then.
const TextInputWithSearch = Tested as unknown as Component<Record<string, unknown>>;

describe("TextInputWithSearch", () => {
    test("renders with content", () => {
        render(TextInputWithSearch, { props: { label: "Test" } });
        const el = screen.getByLabelText("Test");
        expect(el).toBeTruthy();
        expect(el.getAttribute("class")).toContain("text-input-with-search");
    });

    test("Enter in the field searches, without submitting a form", () => {
        const onsearch = vi.fn();
        render(Tested, {
            props: {
                label: "Site",
                inputLabel: "Query",
                searchLabel: "Search",
                value: "lily",
                onsearch,
            },
        });
        const input = screen.getByLabelText("Query");
        const enter = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
        });
        input.dispatchEvent(enter);
        expect(enter.defaultPrevented).toBe(true);
        expect(onsearch).toHaveBeenCalledWith("lily");
        const other = new KeyboardEvent("keydown", { key: "a", bubbles: true, cancelable: true });
        input.dispatchEvent(other);
        expect(other.defaultPrevented).toBe(false);
        expect(onsearch).toHaveBeenCalledOnce();
    });

    test("the search button searches with the current value", () => {
        const onsearch = vi.fn();
        render(Tested, {
            props: {
                label: "Site",
                inputLabel: "Query",
                searchLabel: "Search",
                value: "tea",
                onsearch,
            },
        });
        screen.getByRole("button", { name: "Search" }).click();
        expect(onsearch).toHaveBeenCalledWith("tea");
    });
});

test("Enter and click validate the live query and leave cancelled or composing actions alone", () => {
    const searches: string[] = [];
    const search = (value: string) => {
        searches.push(value);
    };
    const { container } = render(TextInputWithSearch, {
        props: {
            label: "Site",
            inputLabel: "Terms",
            searchLabel: "Find",
            required: true,
            onsearch: search,
        },
    });
    const input = container.querySelector("input")!;
    const button = container.querySelector("button")!;
    expect(input.getAttribute("aria-label")).toBe("Terms");
    expect(button.getAttribute("aria-label")).toBe("Find");
    const enter = (init: KeyboardEventInit = {}) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    let invalid = 0;
    input.addEventListener("invalid", () => invalid++);
    expect(enter()).toBe(false);
    button.click();
    expect(invalid).toBe(2);
    input.value = "  東京  ";
    expect(enter({ isComposing: true })).toBe(true);
    expect(enter({ keyCode: 229 })).toBe(true);
    input.addEventListener("keydown", (e) => e.preventDefault(), { once: true, capture: true });
    button.addEventListener("click", (e) => e.preventDefault(), { once: true, capture: true });
    enter();
    button.click();
    expect(searches).toEqual([]);
    expect(enter()).toBe(false);
    input.value = "إبرة";
    button.click();
    expect(searches).toEqual(["  東京  ", "إبرة"]);
});

test.each(["Enter", "button"])(
    "a same-task %s search after reset validates the original query",
    async (trigger) => {
        const form = document.body.appendChild(document.createElement("form"));
        onTestFinished(() => form.remove());
        const queries: string[] = [];
        render(Tested, {
            target: form,
            props: {
                label: "Site",
                inputLabel: "Terms",
                searchLabel: "Search",
                required: true,
                value: "  東京  ",
                onsearch: (query: string) => {
                    queries.push(query);
                },
            },
        });
        const input = form.querySelector("input")!;
        const search = () => {
            if (trigger === "button") form.querySelector("button")!.click();
            else
                expect(
                    input.dispatchEvent(
                        new KeyboardEvent("keydown", {
                            key: "Enter",
                            bubbles: true,
                            cancelable: true,
                        }),
                    ),
                ).toBe(false);
        };
        const edit = (value: string) => {
            input.value = value;
            input.dispatchEvent(new Event("input", { bubbles: true }));
        };
        edit("Discarded");
        form.reset();
        search();
        expect(queries).toEqual(["  東京  "]);
        edit("Keep");
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        search();
        form.reset();
        edit("إبرة");
        await new Promise((resolve) => setTimeout(resolve, 5));
        search();
        expect(input.value).toBe("إبرة");
        expect(queries).toEqual(["  東京  ", "Keep", "إبرة"]);
    },
);
