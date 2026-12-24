<script lang="ts">
    import type { SvelteHTMLElements } from "svelte/elements";
    // NewsletterSignup component
    //
    // An email subscription form composition with idle, submitting, success,
    // and error states. Renders a native <form> with an email input, submit
    // button, and conditionally-hidden status/alert paragraphs for success
    // and error messages.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label for the form.
    //   heading — string, optional. Visible heading text.
    //   description — string, optional. Body text below the heading.
    //   emailLabel — string, REQUIRED. Visible label for the email input.
    //   emailPlaceholder — string, optional. Email input placeholder.
    //   submitLabel — string, REQUIRED. Submit button text.
    //   state — "idle" | "submitting" | "success" | "error", default "idle".
    //   successMessage — string, optional. Message shown when state is "success".
    //   errorMessage — string, optional. Message shown when state is "error".
    //   method — use "post" to include the email field in the form data.
    //   onsubmit — (event: SubmitEvent) => void, optional. Submit handler.
    //   ...restProps — additional HTML attributes spread onto the <form>.
    //
    // Syntax:
    //   <NewsletterSignup
    //     label="Subscribe to newsletter"
    //     emailLabel="Email"
    //     submitLabel="Subscribe"
    //     state={state}
    //     successMessage="Thanks!"
    //     errorMessage="Something went wrong."
    //     onsubmit={handleSubmit}
    //   />
    //
    // Accessibility:
    //   - Form has aria-label
    //   - Success message uses role="status" + aria-live={live}
    //   - Error message uses role="alert"
    //   - Both status messages are conditionally hidden based on state
    //
    // Internationalization:
    //   - All text content via props
    //
    // Claude rules:
    //   - Headless: no styles
    //   - label, emailLabel, submitLabel are REQUIRED — TypeScript reflects this

    let {
        class: className = "",
        live = "polite",
        atomic = undefined,
        label,
        heading = undefined,
        description = undefined,
        emailLabel,
        emailPlaceholder = undefined,
        submitLabel,
        state = "idle",
        successMessage = undefined,
        errorMessage = undefined,
        onsubmit = undefined,
        ...restProps
    }: {
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Consumer CSS class appended to base class */
        class?: string;
        /** aria-label for the form (REQUIRED) */
        label: string;
        /** Visible heading text */
        heading?: string;
        /** Body text below the heading */
        description?: string;
        /** Visible label for the email input (REQUIRED) */
        emailLabel: string;
        /** Email input placeholder */
        emailPlaceholder?: string;
        /** Submit button text (REQUIRED) */
        submitLabel: string;
        /** Form state */
        state?: "idle" | "submitting" | "success" | "error";
        /** Success message text */
        successMessage?: string;
        /** Error message text */
        errorMessage?: string;
        /** Submit handler */
        onsubmit?: (event: SubmitEvent) => void;
    } & Omit<
        SvelteHTMLElements["form"],
        | "live"
        | "atomic"
        | "class"
        | "label"
        | "heading"
        | "description"
        | "emailLabel"
        | "emailPlaceholder"
        | "submitLabel"
        | "state"
        | "successMessage"
        | "errorMessage"
        | "onsubmit"
    > = $props();

    // Only name the field for POST. A default GET must keep the address out of the URL.
    const emailName = $derived(restProps.method?.toLowerCase() === "post" ? "email" : undefined);
    let isSubmitting = $derived(state === "submitting");
    let isSuccess = $derived(state === "success");
    let isError = $derived(state === "error");
</script>

<!-- NewsletterSignup.svelte -->
<form
    class={["newsletter-signup", className]}
    aria-label={label}
    {...restProps}
    data-state={state}
    aria-busy={isSubmitting || undefined}
    onsubmit={(event) => {
        if (isSubmitting) {
            event.preventDefault();
            return;
        }
        if (!event.defaultPrevented) onsubmit?.(event);
    }}
>
    {#if heading || description}
        <header class="newsletter-signup-header">
            {#if heading}
                <h3 class="newsletter-signup-heading">{heading}</h3>
            {/if}
            {#if description}
                <p class="newsletter-signup-description">{description}</p>
            {/if}
        </header>
    {/if}
    <label class="newsletter-signup-label">
        {emailLabel}
        <input
            class="newsletter-signup-input"
            type="email"
            name={emailName}
            disabled={isSubmitting}
            placeholder={emailPlaceholder}
        />
    </label>
    <button
        class="newsletter-signup-submit"
        type="submit"
        disabled={isSubmitting}
    >
        {submitLabel}
    </button>
    <p
        class="newsletter-signup-success"
        role="status"
        aria-live={live}
        aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
        hidden={!isSuccess}
    >
        {successMessage ?? ""}
    </p>
    <p
        class="newsletter-signup-error"
        role="alert"
        hidden={!isError}
    >
        {errorMessage ?? ""}
    </p>
</form>
