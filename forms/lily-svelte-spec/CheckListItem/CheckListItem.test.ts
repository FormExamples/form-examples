import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";

import CheckListItem from "./CheckListItem.svelte";
import Harness from "./CheckListItemHarness.test.svelte";

function textSnippet(text: string) {
    return (($anchor: Comment) => {
        $anchor.before(document.createTextNode(text));
    }) as any;
}

// Wrap CheckListItem in an <ol> for valid HTML context
function renderInList(props: Record<string, unknown>) {
    const container = document.createElement("div");
    const ol = document.createElement("ol");
    container.appendChild(ol);
    document.body.appendChild(container);
    const result = render(CheckListItem, { props: props as any, target: ol });
    return { ...result, container };
}

describe("CheckListItem", () => {
    it("renders an li element", () => {
        renderInList({ children: textSnippet("Task") });
        const li = document.querySelector("li");
        expect(li).toBeTruthy();
    });

    it("renders a checkbox input", () => {
        renderInList({ children: textSnippet("Task") });
        const checkbox = screen.getByRole("checkbox");
        expect(checkbox).toBeTruthy();
    });

    it("renders children as label text", () => {
        renderInList({ children: textSnippet("Buy groceries") });
        const label = document.querySelector("label");
        expect(label?.textContent).toContain("Buy groceries");
    });

    it("is unchecked by default", () => {
        renderInList({ children: textSnippet("Task") });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(false);
    });

    it("supports checked prop", () => {
        renderInList({ children: textSnippet("Done"), checked: true });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
    });

    it("supports disabled prop", () => {
        renderInList({ children: textSnippet("Locked"), disabled: true });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.disabled).toBe(true);
    });

    it("spreads additional attributes onto li", () => {
        renderInList({ children: textSnippet("Task"), "data-testid": "item-1" });
        const li = document.querySelector("[data-testid='item-1']");
        expect(li).toBeTruthy();
        expect(li?.tagName).toBe("LI");
    });

    it("bind:checked follows a tick by the user (P96-T30)", async () => {
        const user = userEvent.setup();
        render(Harness);
        expect(document.getElementById("bound")?.textContent).toBe("off");
        await user.click(screen.getByRole("checkbox", { name: "Cardiac care" }));
        expect(document.getElementById("bound")?.textContent).toBe("on");
        await user.click(screen.getByText("Cardiac care"));
        expect(document.getElementById("bound")?.textContent).toBe("off");
    });

    it("bind:checked sets the checkbox from the caller's state", async () => {
        const user = userEvent.setup();
        render(Harness, { props: { initial: true } });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.checked).toBe(true);
        await user.click(screen.getByRole("button", { name: "Flip" }));
        expect(checkbox.checked).toBe(false);
    });

    it("puts name and value on the checkbox, so a ticked item is sent with a form", () => {
        renderInList({
            children: textSnippet("Eye care"),
            name: "roadmap",
            value: "rm-107",
            checked: true,
        });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.name).toBe("roadmap");
        expect(checkbox.value).toBe("rm-107");
        const form = document.createElement("form");
        form.append(checkbox.closest("ol")!);
        expect(new FormData(form).getAll("roadmap")).toEqual(["rm-107"]);
    });

    it("follows the caller's value, and a cleared value leaves no stale value on the checkbox", async () => {
        const { rerender } = renderInList({ children: textSnippet("Eye care"), value: "rm-107" });
        const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
        expect(checkbox.value).toBe("rm-107");
        await rerender({ children: textSnippet("Eye care"), value: "rm-108" });
        expect(checkbox.value).toBe("rm-108");
        await rerender({ children: textSnippet("Eye care"), value: undefined });
        expect(checkbox.value).not.toBe("rm-108");
        expect(checkbox.getAttribute("value") ?? "").toBe("");
    });

    it("links a description outside the label to the checkbox", () => {
        renderInList({
            children: textSnippet("Eye care"),
            description: textSnippet("Owned by the eye team"),
        });
        const checkbox = screen.getByRole("checkbox", { name: "Eye care" });
        const description = document.querySelector(".check-list-item-description");
        expect(description?.textContent).toBe("Owned by the eye team");
        expect(description?.closest("label")).toBeNull();
        expect(checkbox.getAttribute("aria-describedby")).toBe(description?.id);
    });

    it("has no description element or aria-describedby without a description", () => {
        renderInList({ children: textSnippet("Eye care") });
        expect(document.querySelector(".check-list-item-description")).toBeNull();
        expect(screen.getByRole("checkbox").hasAttribute("aria-describedby")).toBe(false);
    });
});
