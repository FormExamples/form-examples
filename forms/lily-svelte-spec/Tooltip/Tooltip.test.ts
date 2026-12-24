import { tick } from "svelte";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./Tooltip.svelte";
import TriggerHost from "./TooltipTriggerTestHost.svelte";
import ElementTriggerHost from "./TooltipElementTriggerTestHost.svelte";

describe("Tooltip", () => {
    test("hidden when not visible", () => {
        render(Subject, { props: { label: "Help text", visible: false } });
        expect(screen.queryByRole("tooltip")).toBeNull();
    });

    test("visible when visible is true", () => {
        render(Subject, { props: { label: "Help text", visible: true } });
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("displays label text", () => {
        render(Subject, { props: { label: "Additional info", visible: true } });
        expect(screen.getByRole("tooltip").textContent).toBe("Additional info");
    });

    test("supports id for aria-describedby linking", () => {
        render(Subject, { props: { label: "Tip", visible: true, id: "my-tip" } });
        expect(screen.getByRole("tooltip").id).toBe("my-tip");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "T", visible: true, "data-testid": "tt" } });
        expect(screen.getByTestId("tt")).toBeTruthy();
    });
});

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus, hides on Escape and when focus leaves", async () => {
        const user = userEvent.setup();
        render(TriggerHost);
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        expect(screen.getByRole("tooltip").textContent).toBe("Save the draft");
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        await user.tab({ shift: true });
        expect(screen.getByRole("tooltip")).toBeTruthy();
        await user.tab();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });

    test("shows on hover", async () => {
        const user = userEvent.setup();
        render(TriggerHost);
        await user.hover(screen.getByRole("button", { name: "Save" }));
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("an id that names nothing leaves it hidden", async () => {
        const user = userEvent.setup();
        render(TriggerHost, { props: { triggerId: "missing" } });
        await user.tab();
        expect(screen.queryByRole("tooltip")).toBeNull();
    });
});

describe("Tooltip with a trigger element (P85-T10)", () => {
    test("a trigger with no id, bound with bind:this, shows it on keyboard focus and hover; Escape hides it", async () => {
        const user = userEvent.setup();
        render(ElementTriggerHost);
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        expect(screen.getByRole("tooltip").textContent).toBe("Publish to the public site");
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("tooltip")).toBeNull();
        await user.tab();
        await user.hover(screen.getByRole("button", { name: "Publish" }));
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("the element wins over a triggerId that names nothing", async () => {
        const user = userEvent.setup();
        render(ElementTriggerHost, { props: { triggerId: "nothing-has-this-id" } });
        await user.tab();
        expect(screen.getByRole("tooltip")).toBeTruthy();
    });

    test("a trigger taken away while focused hides the tooltip (tasks.md P85-T10)", async () => {
        const button = document.body.appendChild(document.createElement("button"));
        const { rerender, container } = render(Subject, {
            props: { label: "Save", trigger: button },
        });
        const tip = container.querySelector<HTMLElement>(".tooltip")!;
        button.focus();
        await tick();
        expect(tip.hidden).toBe(false);
        await rerender({ trigger: undefined });
        expect(tip.hidden).toBe(true);
        button.remove();
    });

    test("resolves a trigger id in the tooltip's shadow root", async () => {
        const outer = document.createElement("button");
        outer.id = "open-report";
        const host = document.createElement("div");
        document.body.append(outer, host);
        try {
            const root = host.attachShadow({ mode: "open" });
            const target = document.createElement("div");
            const local = document.createElement("button");
            local.id = outer.id;
            root.append(local, target);
            render(Subject, { target, props: { label: "Report", triggerId: local.id } });
            const panel = target.querySelector<HTMLElement>("[role=tooltip]")!;
            outer.dispatchEvent(new Event("pointerenter"));
            await tick();
            expect(panel.hidden).toBe(true);
            local.dispatchEvent(new Event("pointerenter"));
            await tick();
            expect(panel.hidden).toBe(false);
        } finally {
            host.remove();
            outer.remove();
        }
    });
});
