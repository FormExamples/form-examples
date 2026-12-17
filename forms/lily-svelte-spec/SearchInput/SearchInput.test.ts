import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./SearchInput.svelte";

describe("SearchInput", () => {
    test("renders a search input", () => {
        render(Subject, { props: { label: "Search" } });
        expect(screen.getByRole("searchbox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Search site" } });
        expect(screen.getByLabelText("Search site")).toBeTruthy();
    });

    test("supports required", () => {
        render(Subject, { props: { label: "Search", required: true } });
        expect((screen.getByRole("searchbox") as HTMLInputElement).required).toBe(true);
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "Search", disabled: true } });
        expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "Search", "data-testid": "si" } });
        expect(screen.getByTestId("si")).toBeTruthy();
    });

    test("Escape clears text that is there, fires input and stops there; on an empty field it passes through", () => {
        const inputs: string[] = [];
        let parentSaw = 0;
        const listening = new AbortController();
        document.addEventListener("keydown", () => (parentSaw += 1), { signal: listening.signal });
        render(Subject, {
            props: {
                label: "Search",
                value: "ward",
                oninput: (e: Event) => inputs.push((e.currentTarget as HTMLInputElement).value),
            },
        });
        const input = screen.getByRole("searchbox") as HTMLInputElement;
        const first = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        input.dispatchEvent(first);
        expect(input.value).toBe("");
        expect(inputs).toEqual([""]);
        expect(first.defaultPrevented).toBe(true);
        expect(parentSaw).toBe(0);
        const second = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        input.dispatchEvent(second);
        expect(second.defaultPrevented).toBe(false);
        expect(parentSaw).toBe(1);
        listening.abort();
    });

    test("Escape leaves a disabled or read-only field, and one the consumer's onkeydown prevented, as it is", () => {
        const { unmount } = render(Subject, {
            props: { label: "Search", value: "ward", readonly: true },
        });
        let input = screen.getByRole("searchbox") as HTMLInputElement;
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(input.value).toBe("ward");
        unmount();
        const seen: string[] = [];
        render(Subject, {
            props: {
                label: "Search",
                value: "ward",
                onkeydown: (e: KeyboardEvent) => {
                    seen.push(e.key);
                    e.preventDefault();
                },
            },
        });
        input = screen.getByRole("searchbox") as HTMLInputElement;
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(seen).toEqual(["Escape"]);
        expect(input.value).toBe("ward");
    });
});
