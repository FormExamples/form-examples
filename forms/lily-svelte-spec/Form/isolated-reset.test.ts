import { fireEvent, render } from "@testing-library/svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Host from "./FormResetTestHost.svelte";

beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

function setup() {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = '<form id="first"></form><form id="second"></form><div></div>';
    const [first, second] = shadow.querySelectorAll("form");
    const target = shadow.querySelector("div")!;
    const { rerender } = render(Host, { target, props: { owner: "first" } });
    const [title, checkbox] = target.querySelectorAll("input");
    const [paper, colours] = target.querySelectorAll("select");
    const value = () => target.querySelector("output")!.textContent;
    async function edit() {
        title.value = "Changed";
        await fireEvent.input(title);
        await fireEvent.click(checkbox);
        paper.value = "letter";
        await fireEvent.change(paper);
        colours.options[1].selected = false;
        await fireEvent.change(colours);
        expect(value()).toBe("Changed / false / letter / blue");
    }
    return { first, second, title, edit, value, rerender };
}

test("a shadow form restores the bound values of externally associated fields", async () => {
    const { first, edit, value } = setup();
    await edit();
    first.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    first.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(value()).toBe("Changed / false / letter / blue");
    first.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(value()).toBe("Initial / true / a4 / blue,gold");
});

test("reassigning the fields before the next reset transfers their bindings to the new form", async () => {
    const { first, second, title, edit, value, rerender } = setup();
    await edit();
    await rerender({ owner: "second" });
    expect(title.form).toBe(second);
    first.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(value()).toBe("Changed / false / letter / blue");
    second.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(value()).toBe("Initial / true / a4 / blue,gold");
});
