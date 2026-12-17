// Splitter step and settled value (tasks.md P85-T9, finding 33 of the Roadmaps integration): an arrow press moves it by
// step, and the settled value is reported once per moving key press. Dragging is tested in shared/splitter-drag.test.ts.
import { fireEvent, render, screen } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import Splitter from "./Splitter.svelte";

test("an arrow press moves by step and commits the settled value", async () => {
    const onCommit = vi.fn();
    render(Splitter, { props: { label: "Resize", step: 5, onCommit } });
    const separator = screen.getByRole("separator");
    await fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator.getAttribute("aria-valuenow")).toBe("55");
    expect(onCommit).toHaveBeenCalledWith(55);
    await fireEvent.keyDown(separator, { key: "End" });
    await fireEvent.keyDown(separator, { key: "End" });
    expect(onCommit.mock.calls).toEqual([[55], [100]]);
});

test("without onCommit a key press still moves it", async () => {
    render(Splitter, { props: { label: "Resize" } });
    const separator = screen.getByRole("separator");
    await fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator.getAttribute("aria-valuenow")).toBe("51");
});
