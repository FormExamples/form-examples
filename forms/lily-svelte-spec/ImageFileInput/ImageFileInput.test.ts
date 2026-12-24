import { render, screen } from "@testing-library/svelte";
import { describe, expect, test } from "vitest";
import Subject from "./ImageFileInput.svelte";
describe("ImageFileInput", () => {
    test("renders file input", () => {
        render(Subject, { props: { label: "Photo" } });
        expect((screen.getByLabelText("Photo") as HTMLInputElement).type).toBe("file");
    });
    test("accepts images by default", () => {
        render(Subject, { props: { label: "Photo" } });
        expect((screen.getByLabelText("Photo") as HTMLInputElement).accept).toBe("image/*");
    });
    test("passes through attributes", () => {
        render(Subject, { props: { label: "P", "data-testid": "ii" } });
        expect(screen.getByTestId("ii")).toBeTruthy();
    });

    test("a forwarded type cannot replace the file chooser and a blank label leaves the visible name available", () => {
        const { container } = render(Subject, {
            props: { type: "text", label: "  ", "aria-labelledby": "caption" },
        });
        const input = container.querySelector("input")!;
        expect(input.type).toBe("file");
        expect(input.hasAttribute("aria-label")).toBe(false);
        expect(input.getAttribute("aria-labelledby")).toBe("caption");
    });
});
