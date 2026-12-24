// The answer's response takes focus, unless the consumer has sent it somewhere else in the meantime.
import { fireEvent, render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import CookieBanner from "../CookieBanner/CookieBanner.svelte";
import PageFeedback from "./PageFeedback.svelte";
import { responseFocus } from "./response-focus";

afterEach(() => document.body.replaceChildren());

const cases = [
    {
        name: "PageFeedback",
        component: PageFeedback,
        props: { label: "Feedback", yesLabel: "Yes", noLabel: "No" },
        button: ".page-feedback-yes",
        response: ".page-feedback-yes-response",
        bound: "answer",
        first: "yes",
        other: "no",
        callback: "onAnswer",
    },
    {
        name: "CookieBanner",
        component: CookieBanner,
        props: {
            label: "Cookies",
            acceptLabel: "Accept",
            rejectLabel: "Reject",
            hideLabel: "Hide",
        },
        button: ".cookie-banner-accept",
        response: ".cookie-banner-accepted",
        bound: "decision",
        first: "accepted",
        other: "rejected",
        callback: "onDecision",
    },
];

describe.each(cases)("$name", ({ component, props, button, response, bound, other, callback }) => {
    test("the response takes focus", async () => {
        const { container } = render(component as unknown as Component, { props });
        container.querySelector<HTMLElement>(button)!.focus();
        await fireEvent.click(container.querySelector(button)!);
        await Promise.resolve();
        expect(document.activeElement).toBe(container.querySelector(response));
    });

    test("an answer the consumer changes straight away does not take focus", async () => {
        let current: unknown;
        const all: Record<string, unknown> = { ...props };
        let set: (next: unknown) => void = () => {};
        Object.defineProperty(all, bound, {
            configurable: true,
            enumerable: true,
            get: () => current,
            set: (next) => (current = next),
        });
        all[callback] = () => set(other);
        set = (next) => (current = next);
        const { container } = render(component as unknown as Component, { props: all });
        container.querySelector<HTMLElement>(button)!.focus();
        await fireEvent.click(container.querySelector(button)!);
        await Promise.resolve();
        expect(current).toBe(other);
        expect(document.activeElement).not.toBe(container.querySelector(response));
    });
});

test("the cookie banner's hide button does nothing before a decision", async () => {
    const { container } = render(CookieBanner as unknown as Component, { props: cases[1].props });
    await fireEvent.click(container.querySelector(".cookie-banner-hide")!);
    expect(container.querySelector<HTMLElement>(".cookie-banner")!.hidden).toBe(false);
});

describe("responseFocus", () => {
    function setup() {
        document.body.innerHTML =
            '<button id="from"></button><button id="to"></button><p tabindex="-1"></p>';
        const [from, to] = document.querySelectorAll("button");
        const response = document.querySelector("p")!;
        from.focus();
        return { from, to, response };
    }

    test("no response, no focus to move", () => {
        expect(responseFocus(undefined)).toBeUndefined();
    });

    test("focus the consumer moved stays where it is", () => {
        const { to, response } = setup();
        const focus = responseFocus(response)!;
        to.focus();
        focus();
        expect(document.activeElement).toBe(to);
    });

    test("a hidden or removed response is not focused", () => {
        const { from, response } = setup();
        const focus = responseFocus(response)!;
        const spy = vi.spyOn(response, "focus");
        response.hidden = true;
        focus();
        response.hidden = false;
        response.remove();
        focus();
        expect(spy).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(from);
    });

    test("in a shadow tree the tree's own focus counts, and the page's when it has none", () => {
        const { from } = setup();
        const host = document.createElement("div");
        document.body.append(host);
        const shadow = host.attachShadow({ mode: "open" });
        shadow.innerHTML = '<button></button><p tabindex="-1"></p>';
        const response = shadow.querySelector("p")!;
        expect(document.activeElement).toBe(from);
        responseFocus(response)!();
        expect(shadow.activeElement).toBe(response);
    });
});
