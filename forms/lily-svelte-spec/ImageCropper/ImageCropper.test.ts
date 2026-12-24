import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";
import Subject from "./ImageCropper.svelte";
function textSnippet(text: string) {
    return (($anchor: Comment) => {
        $anchor.before(document.createTextNode(text));
    }) as any;
}
describe("ImageCropper", () => {
    test("renders application role", () => {
        render(Subject, { props: { label: "Image cropper", children: textSnippet("image") } });
        expect(screen.getByRole("application")).toBeTruthy();
    });
    test("has class image-cropper", () => {
        render(Subject, {
            props: { label: "Crop", "data-testid": "ic", children: textSnippet("image") },
        });
        expect(screen.getByTestId("ic").classList.contains("image-cropper")).toBe(true);
    });
    test("has aria-label reflecting label prop", () => {
        render(Subject, { props: { label: "Crop your photo", children: textSnippet("image") } });
        expect(screen.getByLabelText("Crop your photo")).toBeTruthy();
    });
    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "C", "data-testid": "ic2", children: textSnippet("x") },
        });
        expect(screen.getByTestId("ic2")).toBeTruthy();
    });

    test("Alt+ArrowLeft narrows the crop", async () => {
        render(Subject, { props: { label: "Crop", children: textSnippet("x") } });
        const root = screen.getByRole("application");
        await fireEvent.keyDown(root, { key: "ArrowLeft", altKey: true });
        expect(root.getAttribute("data-crop-width")).toBe("99");
    });

    test("a new crop replaces the keyboard starting point without echoing the prop", async () => {
        const onCropChange = vi.fn();
        const { rerender } = render(Subject, {
            props: { label: "Crop", children: textSnippet("image"), onCropChange },
        });
        const root = screen.getByRole("application");
        const crop = { x: 20, y: 10, width: 60, height: 60 };
        await rerender({ crop });
        expect(root.getAttribute("data-crop-x")).toBe("20");
        expect(onCropChange).not.toHaveBeenCalled();
        await fireEvent.keyDown(root, { key: "ArrowRight" });
        expect(onCropChange).toHaveBeenCalledExactlyOnceWith({ ...crop, x: 21 });
    });
    test("a cancelled resize never reaches the crop controller", async () => {
        const onCropChange = vi.fn();
        render(Subject, {
            props: {
                label: "Crop",
                children: textSnippet("image"),
                onCropChange,
                onkeydown: (event: KeyboardEvent) => event.preventDefault(),
            },
        });
        const root = screen.getByRole("application");
        await fireEvent.keyDown(root, { key: "ArrowLeft", altKey: true });
        expect(root.getAttribute("data-crop-width")).toBe("100");
        expect(onCropChange).not.toHaveBeenCalled();
    });
});
