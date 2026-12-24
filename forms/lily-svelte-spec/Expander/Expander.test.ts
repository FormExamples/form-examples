import { createRawSnippet } from "svelte";
import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Expander.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Expander", () => {
    test("renders toggle button", () => {
        render(Subject, { props: { label: "More", children: textSnippet("Content") } });
        expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
    });

    test("collapsed by default", () => {
        render(Subject, { props: { label: "More", children: textSnippet("Hidden") } });
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
        expect(screen.queryByRole("region")).toBeNull();
    });

    test("clicking expands content", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "More", children: textSnippet("Visible") } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
        expect(screen.getByRole("region")).toBeTruthy();
    });

    test("region has aria-label", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Details", children: textSnippet("Info") } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("region").getAttribute("aria-label")).toBe("Details");
    });

    // aria-controls names the region only while it is mounted (tasks.md P85-T7): collapsed, there is nothing to name.
    test("button has aria-controls while expanded, naming the region", () => {
        render(Subject, { props: { label: "More", expanded: true, children: textSnippet("C") } });
        const id = screen.getByRole("button").getAttribute("aria-controls")!;
        expect(document.getElementById(id)).not.toBeNull();
    });

    test("button has no aria-controls while collapsed", () => {
        render(Subject, { props: { label: "More", children: textSnippet("C") } });
        expect(screen.getByRole("button").hasAttribute("aria-controls")).toBe(false);
    });

    test("clicking again collapses", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "More", expanded: true, children: textSnippet("C") } });
        await user.click(screen.getByRole("button"));
        expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false");
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "M", "data-testid": "exp", children: textSnippet("C") },
        });
        expect(screen.getByTestId("exp")).toBeTruthy();
    });

    describe("trigger and actions (tasks.md P85-T7, the Roadmaps editing field)", () => {
        const trigger = createRawSnippet(() => ({
            render: () =>
                '<span><span lang="cy">Agor</span> <span aria-hidden="true">▾</span></span>',
        }));
        const actions = createRawSnippet(() => ({
            render: () => '<span><button type="button">Clirio</button></span>',
        }));
        const fieldset = createRawSnippet(() => ({
            render: () =>
                '<fieldset><legend>Dyddiad agor</legend><input aria-label="Diwrnod" /></fieldset>',
        }));

        test("the trigger snippet is the button's content and name; actions sit beside it, not inside", async () => {
            const user = userEvent.setup();
            const { container } = render(Subject, {
                props: { label: "Opening date", trigger, actions, children: fieldset },
            });
            const button = screen.getByRole("button", { name: "Agor" });
            expect(button.querySelector('[lang="cy"]')).not.toBeNull();
            const clear = screen.getByRole("button", { name: "Clirio" });
            expect(button.contains(clear)).toBe(false);
            expect(clear.closest(".expander-actions")?.parentElement).toBe(
                container.querySelector(".expander"),
            );
            await user.click(button);
            expect(button.getAttribute("aria-expanded")).toBe("true");
            const region = screen.getByRole("region", { name: "Opening date" });
            expect(region.querySelector("fieldset legend")?.textContent).toBe("Dyddiad agor");
        });

        test("without them the button shows the label and there is no actions wrapper", () => {
            const { container } = render(Subject, {
                props: { label: "More", children: textSnippet("x") },
            });
            expect(screen.getByRole("button", { name: "More" })).toBeTruthy();
            expect(container.querySelector(".expander-actions")).toBeNull();
        });
    });

    test("names its parts: .expander-trigger and .expander-content (the Roadmaps audit, 2026-12-16)", async () => {
        const user = userEvent.setup();
        const { container } = render(Subject, {
            props: { label: "More", children: textSnippet("x") },
        });
        const button = container.querySelector(".expander-trigger")!;
        expect(button.localName).toBe("button");
        await user.click(button);
        expect(container.querySelector(".expander-content")?.getAttribute("role")).toBe("region");
    });

    test("region false: content that names itself is not a second labelled region", async () => {
        const user = userEvent.setup();
        const fieldset = createRawSnippet(() => ({
            render: () =>
                '<fieldset><legend>Opening date</legend><input aria-label="Day" /></fieldset>',
        }));
        const { container } = render(Subject, {
            props: { label: "Opening date", region: false, children: fieldset },
        });
        await user.click(screen.getByRole("button", { name: "Opening date" }));
        const content = container.querySelector(".expander-content")!;
        expect(content.hasAttribute("role")).toBe(false);
        expect(content.hasAttribute("aria-label")).toBe(false);
        expect(screen.queryByRole("region")).toBeNull();
        expect(screen.getByRole("group", { name: "Opening date" })).toBeTruthy();
        expect(screen.getByRole("button").getAttribute("aria-controls")).toBe(content.id);
    });

    test("a cancelled click leaves the panel closed", async () => {
        render(Subject, { props: { label: "Details", children: textSnippet("Content") } });
        const button = screen.getByRole("button");
        button.addEventListener("click", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        const user = userEvent.setup();
        await user.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        await user.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });
});
