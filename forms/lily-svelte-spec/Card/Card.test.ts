import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";

import Subject from "./Card.svelte";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Card", () => {
    test("renders a div with no role when unlabelled", () => {
        render(Subject, {
            props: {
                children: textSnippet("Card content"),
            },
        });

        const article = document.querySelector(".card") as HTMLElement;
        expect(article.tagName).toBe("DIV");
        expect(article.hasAttribute("role")).toBe(false);
        expect(article.textContent).toContain("Card content");
    });

    test("renders heading when provided", () => {
        render(Subject, {
            props: {
                heading: "My Card",
                children: textSnippet("Content"),
            },
        });

        const heading = screen.getByRole("heading", { name: "My Card" });
        expect(heading.tagName.toLowerCase()).toBe("h3");
    });

    test("renders heading with custom level", () => {
        render(Subject, {
            props: {
                heading: "Section",
                headingLevel: 2,
                children: textSnippet("Content"),
            },
        });

        expect(screen.getByRole("heading").tagName.toLowerCase()).toBe("h2");
    });

    test("renders heading as link when href provided", () => {
        render(Subject, {
            props: {
                heading: "Product",
                href: "/products/1",
                children: textSnippet("Desc"),
            },
        });

        const link = screen.getByRole("link", { name: "Product" });
        expect(link.getAttribute("href")).toBe("/products/1");
    });

    test("wholeCardLink marks the heading link for the whole-card link, at every level", () => {
        for (const headingLevel of [2, 3, 4, 5, 6] as const) {
            const { unmount } = render(Subject, {
                props: {
                    heading: "Product",
                    href: "/products/1",
                    headingLevel,
                    wholeCardLink: true,
                    children: textSnippet("Desc"),
                },
            });
            expect(
                screen.getByRole("link", { name: "Product" }).hasAttribute("data-lily-card-link"),
            ).toBe(true);
            unmount();
        }
    });

    test("without wholeCardLink the heading link is not marked", () => {
        render(Subject, {
            props: { heading: "Product", href: "/products/1", children: textSnippet("Desc") },
        });
        expect(
            screen.getByRole("link", { name: "Product" }).hasAttribute("data-lily-card-link"),
        ).toBe(false);
    });

    test("applies aria-label", () => {
        render(Subject, {
            props: {
                label: "Featured card",
                children: textSnippet("Content"),
            },
        });

        expect(screen.getByRole("group", { name: "Featured card" })).toBeTruthy();
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: {
                "data-testid": "card",
                children: textSnippet("Content"),
            },
        });

        expect(screen.getByTestId("card")).toBeTruthy();
    });

    test.each([2, 3, 4, 5, 6] as const)(
        "heading level %i renders that element, plain or linked",
        (level) => {
            const { unmount } = render(Subject, {
                props: { heading: "Plain", headingLevel: level, children: textSnippet("Body") },
            });
            const plain = document.querySelector(`.card h${level}`) as HTMLElement;
            expect(plain.textContent).toBe("Plain");
            expect(plain.querySelector("a")).toBeNull();
            unmount();
            render(Subject, {
                props: {
                    heading: "Linked",
                    headingLevel: level,
                    href: "/x",
                    children: textSnippet("Body"),
                },
            });
            const link = document.querySelector(`.card h${level} a`) as HTMLAnchorElement;
            expect(link.textContent).toBe("Linked");
            expect(link.getAttribute("href")).toBe("/x");
        },
    );

    test("omits heading element when headingLevel is out of range", () => {
        const { container } = render(Subject, {
            props: {
                heading: "Ignored",
                headingLevel: 7 as any,
                children: textSnippet("Body"),
            },
        });
        expect(container.querySelector("h2, h3, h4, h5, h6")).toBeNull();
    });
});
