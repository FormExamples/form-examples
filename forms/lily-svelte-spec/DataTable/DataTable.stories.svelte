<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import DataTable from "./DataTable.svelte";
    const { Story } = defineMeta({ title: "Headless/DataTable", component: DataTable });
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const start = canvas.getByText("Agenda");
        start.focus();
        await expect(start).toHaveFocus();
        await userEvent.keyboard("{ArrowDown}");
        await expect(canvas.getByText("Minutes")).toHaveFocus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(canvas.getByText("Published")).toHaveFocus();
        await userEvent.keyboard("{ArrowUp}{Enter}");
        await expect(canvas.getByRole("button", { name: "Download" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        await expect(canvas.getByRole("button", { name: "Download" }).closest("td")).toHaveFocus();
    }}
>
    <DataTable label="Shared documents">
        <thead>
            <tr>
                <th scope="col">Document</th>
                <th scope="col">Actions</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td tabindex="0">Agenda</td>
                <td>
                    <button
                        type="button"
                        disabled>Archive</button
                    >
                    <button
                        type="button"
                        tabindex="-1">Download</button
                    >
                </td>
            </tr>
            <tr hidden>
                <td>Private</td>
                <td>Draft</td>
            </tr>
            <tr>
                <td>Minutes</td>
                <td>Published</td>
            </tr>
        </tbody>
    </DataTable>
</Story>

<Story
    name="Decorative column"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const first = canvas.getByText("Agenda");
        const status = canvas.getByText("Published");
        first.focus();
        await userEvent.keyboard("{ArrowRight}");
        await expect(status).toHaveFocus();
        await userEvent.keyboard("{ArrowLeft}");
        await expect(first).toHaveFocus();
        await expect(canvas.getByText("→")).toHaveAttribute("tabindex", "-1");
    }}
>
    <DataTable label="Document status">
        <tbody>
            <tr>
                <td tabindex="0">Agenda</td>
                <td aria-hidden="true">→</td>
                <td>Published</td>
            </tr>
        </tbody>
    </DataTable>
</Story>
