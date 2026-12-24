// Observers see things that are not steps: text between steps, and entries for other elements.
import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import VideoPlayer from "../VideoPlayer/VideoPlayer.svelte";
import ScrollerBase from "./ScrollerBase.svelte";

let report: (entries: Partial<IntersectionObserverEntry>[]) => void;
const observe = vi.fn();
const unobserve = vi.fn();
beforeEach(() => {
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: typeof report) {
                report = callback;
            }
            observe = observe;
            unobserve = unobserve;
            disconnect() {}
        },
    );
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

test("text added to or removed from the scroller is not observed as a step", async () => {
    const { container } = render(ScrollerBase as unknown as Component, {
        props: {
            onIndexChange: vi.fn(),
            children: createRawSnippet(() => ({ render: () => "<section></section>" })),
        } as Record<string, unknown>,
    });
    const root = container.querySelector(".scroller-base")!;
    expect(observe).toHaveBeenCalledTimes(1);
    const text = document.createTextNode("between");
    const step = document.createElement("section");
    root.append(text, step);
    await Promise.resolve();
    expect(observe).toHaveBeenCalledTimes(2);
    expect(observe).toHaveBeenLastCalledWith(step);
    text.remove();
    step.remove();
    await Promise.resolve();
    expect(unobserve).toHaveBeenCalledExactlyOnceWith(step);
});

test("VideoPlayer neither plays nor pauses for another element's entry", () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
    const { container } = render(VideoPlayer as unknown as Component, {
        props: { src: "a.mp4", label: "Clip", autoplay: true } as Record<string, unknown>,
    });
    report([{ target: container, isIntersecting: true, intersectionRatio: 1 }]);
    expect(play).not.toHaveBeenCalled();
    expect(pause).not.toHaveBeenCalled();
    report([
        { target: container.querySelector("video")!, isIntersecting: true, intersectionRatio: 1 },
    ]);
    expect(play).toHaveBeenCalledOnce();
    vi.restoreAllMocks();
});
