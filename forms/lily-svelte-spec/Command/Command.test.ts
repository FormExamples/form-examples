import { tick } from "svelte";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Command.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Command", () => {
    test("renders search region", () => {
        render(Subject, { props: { label: "Commands", children: textSnippet("Items") } });
        expect(screen.getByRole("search", { name: "Commands" })).toBeTruthy();
    });

    test("renders search input", () => {
        render(Subject, { props: { label: "Commands", children: textSnippet("Items") } });
        expect(screen.getByRole("searchbox")).toBeTruthy();
    });

    test("renders listbox", () => {
        render(Subject, { props: { label: "Commands", children: textSnippet("Items") } });
        expect(screen.getByRole("listbox")).toBeTruthy();
    });

    test("applies placeholder", () => {
        render(Subject, {
            props: { label: "Cmd", placeholder: "Type...", children: textSnippet("Items") },
        });
        expect(screen.getByPlaceholderText("Type...")).toBeTruthy();
    });

    test("input is focusable", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Cmd", children: textSnippet("Items") } });
        await user.tab();
        expect(document.activeElement).toBe(screen.getByRole("searchbox"));
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "Cmd", "data-testid": "cmd", children: textSnippet("Items") },
        });
        expect(screen.getByTestId("cmd")).toBeTruthy();
    });

    test.each(["reset", "cancelled", "new draft"])(
        "form %s preserves the appropriate query and highlight",
        async (mode) => {
            const form = document.createElement("form");
            document.body.append(form);
            try {
                const children = (($anchor: Comment) => {
                    const option = document.createElement("div");
                    option.setAttribute("role", "option");
                    option.textContent = "Alice";
                    $anchor.before(option);
                }) as any;
                render(Subject, {
                    target: form,
                    props: { label: "Find", value: "Start", children },
                });
                const input = screen.getByRole("searchbox") as HTMLInputElement;
                await fireEvent.input(input, { target: { value: "@a" } });
                await fireEvent.keyDown(input, { key: "ArrowDown" });
                const option = screen.getByRole("option");
                expect(input.getAttribute("aria-activedescendant")).toBe(option.id);
                if (mode === "cancelled")
                    form.addEventListener("reset", (event) => event.preventDefault(), {
                        once: true,
                    });
                form.reset();
                if (mode === "new draft") {
                    await fireEvent.input(input, { target: { value: "@al" } });
                    await fireEvent.keyDown(input, { key: "ArrowDown" });
                }
                await new Promise((resolve) => setTimeout(resolve, 0));
                await tick();
                expect(input.value).toBe(
                    mode === "reset" ? "Start" : mode === "cancelled" ? "@a" : "@al",
                );
                expect(input.getAttribute("aria-activedescendant")).toBe(
                    mode === "reset" ? null : option.id,
                );
            } finally {
                form.remove();
            }
        },
    );
});
