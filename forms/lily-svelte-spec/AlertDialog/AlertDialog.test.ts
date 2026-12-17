import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "./AlertDialog.svelte";

// Helper to create a Svelte 5 snippet for children content.
function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("AlertDialog", () => {
    test("is hidden when open is false", () => {
        render(Subject, {
            props: {
                open: false,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement | null = screen.queryByRole("alertdialog");
        expect(dialog).toBeNull();
    });

    test("is visible when open is true", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog).toBeTruthy();
    });

    test("has alertdialog role", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog.getAttribute("role")).toBe("alertdialog");
    });

    test("has aria-labelledby referencing the title", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Delete Item",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        const labelledBy: string | null = dialog.getAttribute("aria-labelledby");
        expect(labelledBy).toBeTruthy();

        const titleElement: HTMLElement | null = document.getElementById(labelledBy!);
        expect(titleElement).toBeTruthy();
        expect(titleElement!.textContent).toContain("Delete Item");
    });

    test("has aria-describedby when description is provided", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Delete",
                description: "This action cannot be undone.",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        const describedBy: string | null = dialog.getAttribute("aria-describedby");
        expect(describedBy).toBeTruthy();

        const descElement: HTMLElement | null = document.getElementById(describedBy!);
        expect(descElement).toBeTruthy();
        expect(descElement!.textContent).toContain("This action cannot be undone.");
    });

    test("does not have aria-describedby when description is not provided", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog.getAttribute("aria-describedby")).toBeNull();
    });

    test("has aria-modal true", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
    });

    test("renders title text", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Warning",
                children: textSnippet("Content"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog.textContent).toContain("Warning");
    });

    test("renders children content", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Are you sure you want to proceed?"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        expect(dialog.textContent).toContain("Are you sure you want to proceed?");
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Test",
                "data-testid": "custom-dialog",
                children: textSnippet("Content"),
            },
        });

        const dialog: HTMLElement = screen.getByTestId("custom-dialog");
        expect(dialog).toBeTruthy();
    });

    test("native close event closes the dialog", async () => {
        render(Subject, {
            props: {
                open: true,
                title: "Confirm",
                children: textSnippet("Actions"),
            },
        });

        const dialog: HTMLElement = screen.getByRole("alertdialog");
        await fireEvent(dialog, new Event("close"));
        expect(screen.queryByRole("alertdialog")).toBeNull();
    });

    test("names its parts with stable classes (tasks.md P85-T26)", () => {
        const { container } = render(Subject, {
            props: {
                open: true,
                title: "Delete record?",
                description: "This cannot be undone.",
                children: textSnippet("Actions"),
            },
        });
        const dialog = container.querySelector(".alert-dialog")!;
        const content = dialog.querySelector(":scope > .alert-dialog-content")!;
        expect(content).not.toBeNull();
        const title = content.querySelector(".alert-dialog-title")!;
        const description = content.querySelector(".alert-dialog-description")!;
        expect(title.textContent?.trim()).toBe("Delete record?");
        expect(description.textContent?.trim()).toBe("This cannot be undone.");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
        expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
    });
});

describe("AlertDialog options (the Roadmaps audit, 2026-12-16)", () => {
    test("headingLevel renders the title as that heading, with the same class and id", () => {
        render(Subject, {
            props: {
                open: true,
                title: "Delete record?",
                headingLevel: 2,
                children: textSnippet("x"),
            },
        });
        const heading = screen.getByRole("heading", { level: 2, name: "Delete record?" });
        expect(heading.classList.contains("alert-dialog-title")).toBe(true);
        expect(screen.getByRole("alertdialog").getAttribute("aria-labelledby")).toBe(heading.id);
    });

    test("without headingLevel the title is a paragraph, as before", () => {
        render(Subject, {
            props: { open: true, title: "Delete record?", children: textSnippet("x") },
        });
        expect(screen.queryByRole("heading")).toBeNull();
    });

    test("dismissible false: Escape and cancel leave it open", async () => {
        render(Subject, {
            props: {
                open: true,
                title: "Delete record?",
                dismissible: false,
                children: textSnippet("x"),
            },
        });
        const dialog = screen.getByRole("alertdialog");
        await fireEvent.keyDown(dialog, { key: "Escape" });
        await fireEvent(dialog, new Event("cancel", { cancelable: true }));
        expect(screen.queryByRole("alertdialog")).not.toBeNull();
    });

    test("Escape closes it by default", async () => {
        render(Subject, {
            props: { open: true, title: "Delete record?", children: textSnippet("x") },
        });
        await fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
        expect(screen.queryByRole("alertdialog")).toBeNull();
    });
});
