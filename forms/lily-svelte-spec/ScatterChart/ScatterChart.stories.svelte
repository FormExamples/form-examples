<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import ScatterChart from "./ScatterChart.svelte";
    const { Story } = defineMeta({ title: "Headless/ScatterChart", component: ScatterChart });
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas }) => {
        const chart = canvas.getByRole("img", { name: "Library visits ranged from 8 to 20" });
        const values = canvas.getByRole("table", { name: "Library visits" });
        await expect(chart).not.toContainElement(values);
        await expect(canvas.getByRole("figure")).toContainElement(values);
        await expect(canvas.getByRole("cell", { name: "20" })).toBeVisible();
    }}
>
    <ScatterChart label="Library visits ranged from 8 to 20">
        <svg
            width="220"
            height="68"
            viewBox="0 0 220 68"
            aria-hidden="true"
            ><g fill="currentColor"
                ><circle
                    cx="10"
                    cy="34"
                    r="5"
                /><circle
                    cx="110"
                    cy="44"
                    r="5"
                /><circle
                    cx="210"
                    cy="14"
                    r="5"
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
    </ScatterChart>
</Story>
