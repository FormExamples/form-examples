import { createRawSnippet } from "svelte";
import { render } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import Subject from "./TileMap.svelte";

function snippet(html: string) {
    return (($anchor: Comment) => {
        const tpl = document.createElement("template");
        tpl.innerHTML = html;
        for (const node of Array.from(tpl.content.childNodes)) $anchor.before(node);
    }) as any;
}

describe("TileMap", () => {
    test("renders a div with class tile-map", () => {
        const { container } = render(Subject, { label: "USA tile map", children: snippet("x") });
        const root = container.querySelector(".tile-map");
        expect(root).toBeTruthy();
        expect(root?.tagName).toBe("DIV");
    });

    test("applies role=group with aria-label and aria-roledescription", () => {
        const { container } = render(Subject, { label: "USA tile map", children: snippet("x") });
        const map = container.querySelector(".tile-map");
        expect(map?.getAttribute("role")).toBe("group");
        expect(map?.getAttribute("aria-label")).toBe("USA tile map");
        expect(map?.getAttribute("aria-roledescription")).toBe("tile map");
    });

    test("P80-T9 reads every place and its value without the drawing: a labelled group, never an img", () => {
        const { container } = render(Subject, {
            label: "Regions",
            children: snippet(
                '<button data-tile>North, 12</button><button data-tile aria-label="South, 7">S</button>',
            ),
        });
        const map = container.querySelector(".tile-map") as HTMLElement;
        expect(map.getAttribute("role")).toBe("group");
        expect(map.closest('[role="img"]')).toBeNull();
        const names = Array.from(map.querySelectorAll("[data-tile]")).map(
            (t) => t.getAttribute("aria-label") ?? t.textContent?.trim(),
        );
        expect(names).toEqual(["North, 12", "South, 7"]);
    });

    test("ArrowRight moves focus to the next tile", () => {
        const { container } = render(Subject, {
            label: "x",
            children: snippet(
                '<button data-tile tabindex="0">A</button><button data-tile tabindex="-1">B</button>',
            ),
        });
        const tiles = Array.from(container.querySelectorAll("[data-tile]")) as HTMLElement[];
        tiles[0].focus();
        const map = container.querySelector(".tile-map") as HTMLDivElement;
        map.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        expect(document.activeElement).toBe(tiles[1]);
    });

    test("Enter dispatches a tile-activate event on the focused tile", () => {
        const { container } = render(Subject, {
            label: "x",
            children: snippet('<button data-tile tabindex="0">A</button>'),
        });
        const tile = container.querySelector("[data-tile]") as HTMLElement;
        const handler = vi.fn();
        tile.addEventListener("tile-activate", handler);
        tile.focus();
        const map = container.querySelector(".tile-map") as HTMLDivElement;
        map.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        expect(handler).toHaveBeenCalledOnce();
    });

    test("Escape blurs the focused tile", () => {
        const { container } = render(Subject, {
            label: "x",
            children: snippet('<button data-tile tabindex="0">A</button>'),
        });
        const tile = container.querySelector("[data-tile]") as HTMLElement;
        tile.focus();
        expect(document.activeElement).toBe(tile);
        const map = container.querySelector(".tile-map") as HTMLDivElement;
        map.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(document.activeElement).not.toBe(tile);
    });
});

describe("TileMap rows", () => {
    // A 2-by-2 grid: A B on top, C D below, each tile 10 wide and 10 tall.
    function grid() {
        const { container } = render(Subject, {
            label: "Map",
            children: snippet(
                '<button data-tile tabindex="0">A</button><button data-tile tabindex="-1">B</button>' +
                    '<button data-tile tabindex="-1">C</button><button data-tile tabindex="-1">D</button>',
            ),
        });
        const tiles = Array.from(container.querySelectorAll<HTMLElement>("[data-tile]"));
        const at = [
            [0, 0],
            [10, 0],
            [0, 10],
            [10, 10],
        ];
        tiles.forEach((tile, i) => {
            const [left, top] = at[i];
            tile.getBoundingClientRect = () => ({ left, top, width: 10, height: 10 }) as DOMRect;
        });
        const press = (key: string) => {
            const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
            (document.activeElement as HTMLElement).dispatchEvent(event);
            return event;
        };
        return { tiles, press, map: container.querySelector(".tile-map") as HTMLElement };
    }

    test("ArrowDown and ArrowUp go to the nearest tile in the next or previous row", () => {
        const { tiles, press } = grid();
        tiles[1].focus();
        expect(press("ArrowDown").defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(tiles[3]);
        press("ArrowUp");
        expect(document.activeElement).toBe(tiles[1]);
        // Nothing above the top row: focus stays.
        press("ArrowUp");
        expect(document.activeElement).toBe(tiles[1]);
    });

    test("ArrowLeft and ArrowRight stop at the ends instead of wrapping", () => {
        const { tiles, press } = grid();
        tiles[0].focus();
        press("ArrowLeft");
        expect(document.activeElement).toBe(tiles[0]);
        tiles[3].focus();
        press("ArrowRight");
        expect(document.activeElement).toBe(tiles[3]);
        press("ArrowLeft");
        expect(document.activeElement).toBe(tiles[2]);
    });

    test("Escape leaves the tile; Space activates it; a key with focus outside the tiles moves nothing", () => {
        const { tiles, press, map } = grid();
        tiles[2].focus();
        let activated = 0;
        tiles[2].addEventListener("tile-activate", () => activated++);
        press(" ");
        expect(activated).toBe(1);
        press("Escape");
        expect(document.activeElement).not.toBe(tiles[2]);
        map.tabIndex = -1;
        map.focus();
        const down = new KeyboardEvent("keydown", {
            key: "ArrowDown",
            bubbles: true,
            cancelable: true,
        });
        map.dispatchEvent(down);
        expect(document.activeElement).toBe(map);
    });

    test("keydown on a TileMap with no tiles does nothing", () => {
        const { container } = render(Subject, { label: "Empty map", children: snippet("") });
        const map = container.querySelector(".tile-map") as HTMLElement;
        const event = new KeyboardEvent("keydown", {
            key: "ArrowRight",
            bubbles: true,
            cancelable: true,
        });
        map.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
    });
});

describe("TileMap and modifier keys", () => {
    // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.
    test("leaves Alt, Ctrl and Meta to the browser", () => {
        const { container } = render(Subject, {
            props: {
                label: "L",
                children: createRawSnippet(() => ({ render: () => "<span></span>" })),
            },
        });
        const el = container.querySelector<HTMLElement>(".tile-map")!;
        el.insertAdjacentHTML(
            "beforeend",
            "<button data-tile>A</button><button data-tile>B</button>",
        );
        const press = (key: string, init: KeyboardEventInit = {}) => {
            const event = new KeyboardEvent("keydown", {
                key,
                bubbles: true,
                cancelable: true,
                ...init,
            });
            el.dispatchEvent(event);
            return event.defaultPrevented;
        };
        for (const modifier of ["altKey", "ctrlKey", "metaKey"])
            expect(press("ArrowRight", { [modifier]: true })).toBe(false);
        expect(press("ArrowRight")).toBe(true);
    });

    test("vertical navigation picks the closest centre in the adjacent row", () => {
        const { container } = render(Subject, {
            label: "Map",
            children: snippet(
                "<button data-tile>A</button><button data-tile>B</button><button data-tile>C</button><button data-tile>D</button>",
            ),
        });
        const buttons = container.querySelectorAll("button");
        const positions = [
            [50, 0, 20],
            [49, 20, 90],
            [20, 20, 80],
            [50, 40, 20],
        ];
        buttons.forEach((button, index) => {
            const [x, y, width] = positions[index];
            button.getBoundingClientRect = () => new DOMRect(x, y, width, 20);
        });
        buttons[0].focus();
        buttons[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        expect(document.activeElement).toBe(buttons[2]);
    });
    test("navigation skips inaccessible tiles and leaves filters and composition alone", () => {
        const { container } = render(Subject, {
            label: "Map",
            children: snippet(
                '<input><button data-tile>A</button><div aria-hidden="true"><button data-tile>B</button></div><button data-tile disabled>C</button><button data-tile>D</button>',
            ),
        });
        const buttons = container.querySelectorAll("button");
        const filter = container.querySelector("input")!;
        const move = (target: HTMLElement, isComposing = false) =>
            target.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key: "ArrowRight",
                    bubbles: true,
                    cancelable: true,
                    isComposing,
                }),
            );
        filter.focus();
        expect(move(filter)).toBe(true);
        buttons[0].focus();
        expect(move(buttons[0], true)).toBe(true);
        expect(move(buttons[0])).toBe(false);
        expect(document.activeElement).toBe(buttons[3]);
    });

    test("an aria-disabled tile suppresses native Enter and Space without activating", () => {
        const { container } = render(Subject, {
            label: "Map",
            children: snippet('<button data-tile aria-disabled="true">A</button>'),
        });
        const tile = container.querySelector("button")!;
        const activate = vi.fn();
        tile.addEventListener("tile-activate", activate);
        tile.focus();
        for (const key of ["Enter", " "])
            expect(
                tile.dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                ),
            ).toBe(false);
        expect(activate).not.toHaveBeenCalled();
    });
});
