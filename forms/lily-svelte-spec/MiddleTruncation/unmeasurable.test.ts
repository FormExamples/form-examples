// Where the space or the text cannot be measured, the whole text is shown.
import { render } from "@testing-library/svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import MiddleTruncation from "./MiddleTruncation.svelte";

const text = "abcdefghijklmnopqrstuvwxyz";
let resized: () => void;
beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(8);
    vi.stubGlobal(
        "ResizeObserver",
        class {
            constructor(callback: () => void) {
                resized = callback;
            }
            observe() {}
            disconnect() {}
        },
    );
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});
const measureWith = (context: unknown) =>
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
const monospace = { font: "", measureText: (s: string) => ({ width: [...s].length }) };
const shown = (props = {}) => {
    const { container } = render(MiddleTruncation, { props: { text, ellipsis: "…", ...props } });
    return () => container.querySelector(".middle-truncation-visual")!.textContent;
};

test("when the padding takes all the width", () => {
    measureWith(monospace);
    expect(shown({ style: "padding: 0 4px" })()).toBe(text);
    expect(shown()()).toContain("…");
});

test("when the browser gives no canvas context", () => {
    measureWith(null);
    expect(shown()()).toBe(text);
});

test("resizes that arrive before the next frame are measured once", () => {
    measureWith(monospace);
    const frames: number[] = [];
    vi.stubGlobal("requestAnimationFrame", () => frames.push(1));
    const cancel = vi.fn();
    vi.stubGlobal("cancelAnimationFrame", cancel);
    shown();
    resized();
    expect(cancel).not.toHaveBeenCalled();
    resized();
    expect(cancel).toHaveBeenCalledExactlyOnceWith(1);
});
