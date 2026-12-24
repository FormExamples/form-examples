<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ColumnChart from "./ColumnChart.svelte";
    const { Story } = defineMeta({ title: "Headless/ColumnChart", component: ColumnChart });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const chart = canvas.getByRole("img", { name: "Library visits peaked on Friday" });
        const values = canvas.getByRole("table", { name: "Library visits" });
        await expect(chart).not.toContainElement(values);
        await expect(canvas.getByRole("figure")).toContainElement(values);
        await expect(canvas.getByRole("cell", { name: "20" })).toBeVisible();
    }}
>
    <ColumnChart label="Library visits peaked on Friday">
        <svg
            width="220"
            height="68"
            viewBox="0 0 220 68"
            aria-hidden="true"
            ><g fill="currentColor"
                ><rect
                    x="10"
                    y="34"
                    width="50"
                    height="30"
                /><rect
                    x="85"
                    y="44"
                    width="50"
                    height="20"
                /><rect
                    x="160"
                    y="14"
                    width="50"
                    height="50"
                /></g
            ></svg
        >
        {#snippet dataTable()}
            <table>
                <caption>Library visits</caption>
                <thead><tr><th scope="col">Day</th><th scope="col">Visits</th></tr></thead>
                <tbody>
                    <tr><th scope="row">Monday</th><td>12</td></tr>
                    <tr><th scope="row">Wednesday</th><td>8</td></tr>
                    <tr><th scope="row">Friday</th><td>20</td></tr>
                </tbody>
            </table>
        {/snippet}
    </ColumnChart>
</Story>
