<script
    module
    lang="ts"
>
    import { expect, waitFor } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import CookieBanner from "./CookieBanner.svelte";
    const { Story } = defineMeta({ title: "Headless/CookieBanner", component: CookieBanner });
</script>

<script lang="ts">
    let decision = $state<"accepted" | "rejected">();
    let hidden = $state(false);
    function review() {
        decision = undefined;
        hidden = false;
    }
</script>

<Story
    name="Default"
    tags={["autodocs"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        const reject = canvas.getByRole("button", { name: "Reject analytics" });
        reject.focus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() =>
            expect(canvas.getByText("Analytics rejected.").parentElement).toHaveFocus(),
        );
        await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
        await expect(canvas.queryByRole("region")).toBeNull();
        await userEvent.click(canvas.getByRole("button", { name: "Review cookie settings" }));
        await expect(reject).toBeVisible();
        await userEvent.click(canvas.getByRole("button", { name: "Accept analytics" }));
        await waitFor(() =>
            expect(canvas.getByText("Analytics accepted.").parentElement).toHaveFocus(),
        );
    }}
>
    <CookieBanner
        label="Cookies"
        acceptLabel="Accept analytics"
        rejectLabel="Reject analytics"
        hideLabel="Dismiss"
        bind:decision
        bind:hidden
    >
        <p>May we use analytics cookies?</p>
        {#snippet accepted()}<p>Analytics accepted.</p>{/snippet}
        {#snippet rejected()}<p>Analytics rejected.</p>{/snippet}
    </CookieBanner>
    <button
        type="button"
        onclick={review}>Review cookie settings</button
    >
</Story>

<Story
    name="Confirmation without a dismiss button"
    tags={["autodocs", "!dev"]}
    asChild
    play={async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Accept analytics" }));
        await waitFor(() =>
            expect(canvas.getByText("Analytics accepted.").parentElement).toHaveFocus(),
        );
        await expect(canvas.queryByRole("button")).toBeNull();
    }}
>
    <CookieBanner
        label="Cookies"
        acceptLabel="Accept analytics"
        rejectLabel="Reject analytics"
        hideLabel=" "
    >
        <p>May we use analytics cookies?</p>
        {#snippet accepted()}<p>Analytics accepted.</p>{/snippet}
        {#snippet rejected()}<p>Analytics rejected.</p>{/snippet}
    </CookieBanner>
</Story>
