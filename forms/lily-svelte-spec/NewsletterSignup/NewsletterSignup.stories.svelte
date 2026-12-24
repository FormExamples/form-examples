<script
    module
    lang="ts"
>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";
    import NewsletterSignup from "./NewsletterSignup.svelte";

    const { Story } = defineMeta({
        title: "Headless/NewsletterSignup",
        component: NewsletterSignup,
    });
</script>

<script lang="ts">
    let state = $state<"idle" | "submitting" | "success" | "error">("idle");
</script>

<Story
    name="Default"
    tags={["autodocs", "!dev"]}
    args={{
        label: "Subscribe to newsletter",
        heading: "Stay informed",
        description: "Monthly product updates.",
        emailLabel: "Email address",
        emailPlaceholder: "you@example.com",
        submitLabel: "Subscribe",
        state: "idle",
        successMessage: "Thanks for subscribing!",
        errorMessage: "Something went wrong. Please try again.",
    }}
/>

<Story
    name="Submit and retry"
    asChild
    play={async ({ canvas, userEvent }) => {
        const form = canvas.getByRole("form", { name: "News" }),
            email = canvas.getByRole("textbox", { name: "Email address" }),
            submit = canvas.getByRole("button", { name: "Subscribe" });
        await userEvent.click(submit);
        await expect(canvas.getByRole("alert")).toHaveTextContent("Please try again");
        await userEvent.type(email, "reader@example.org{Enter}");
        await expect(form).toHaveAttribute("data-state", "submitting");
        await expect(email).toHaveAttribute("name", "email");
        await expect(form).toHaveAttribute("aria-busy", "true");
        await expect(email).toBeDisabled();
        await expect(submit).toBeDisabled();
        await userEvent.click(canvas.getByRole("button", { name: "Simulate confirmation" }));
        await expect(canvas.getByRole("status")).toHaveTextContent("Check your inbox");
        await expect(canvas.queryByRole("alert")).toBeNull();
        await expect(email).toBeEnabled();
    }}
>
    <NewsletterSignup
        label="News"
        method="post"
        heading="Updates"
        emailLabel="Email address"
        submitLabel="Subscribe"
        {state}
        successMessage="Check your inbox"
        errorMessage="Please try again"
        onsubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget as HTMLFormElement);
            state = data.get("email") ? "submitting" : "error";
        }}
    />
    {#if state === "submitting"}<button
            type="button"
            onclick={() => (state = "success")}>Simulate confirmation</button
        >{/if}
</Story>
