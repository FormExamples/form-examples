<script lang="ts">
    // ImmunizationRecordList component
    //
    // A list of a patient's immunizations, whose status is never blank (tasks.md P28-T3, spec/healthcare-ui). "None known", "not recorded",
    // "unavailable", "omitted" and "not applicable" are different facts, and an empty list could be read as any of them, so the status is
    // required and, for any status but "known", shown as the list's one item.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   status: "known" | "none-known" | "not-recorded" | "unavailable" | "omitted" | "not-applicable" (required) — rendered as data-status
    //   statusLabel: string (required) — the status in words; names the list, and is its one item unless status is known
    //   label: string (optional) — the accessible name, when it should differ from statusLabel
    //   conflictLabel: string (optional) — shown instead of statusLabel when the status is "none-known" and the list holds an entry (HC-C17)
    //   entryCount: number (optional) — how many entries you render (withdrawn ones not counted), so a server render shows the conflict at once (P86-T8)
    //   children: slot (optional) — immunization-record-list-item items
    //   ...restProps — additional HTML attributes spread onto the <ul>.
    //
    // References:
    //   - FHIR Immunization: https://hl7.org/fhir/R4/immunization.html
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingProp } from "../dev-warning";
    import { recordListState, watchEntries } from "../record-list-state";

    let {
        class: className = "",
        status,
        statusLabel,
        label,
        conflictLabel = undefined,
        entryCount = undefined,
        children,
        ...restProps
    }: {
        status:
            "known" | "none-known" | "not-recorded" | "unavailable" | "omitted" | "not-applicable";
        statusLabel: string;
        label?: string;
        /** Your words for a list that says none are known and holds an entry, shown instead of `statusLabel`; it never says both. */
        conflictLabel?: string;
        /**
         * How many entries you render, withdrawn ones (refuted, entered in error) not counted. With it, a list that says none
         * are known and holds an entry shows the conflict in server HTML, a printed summary or a page whose script failed;
         * without it the entries are found only once the script runs. Entries the count leaves out are still found then.
         */
        entryCount?: number;
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["ul"],
        "status" | "statusLabel" | "label" | "conflictLabel" | "entryCount" | "children"
    > = $props();

    // "None known" beside an entry is never said (HC-C17): the entries are counted by you (entryCount, which the server render
    // sees) and read from the page, and watched (which needs the script).
    let list: HTMLUListElement;
    let found = $state(false);
    const entries = $derived((entryCount ?? 0) > 0 || found);
    $effect(() => {
        if (status !== "none-known") {
            found = false;
            return;
        }
        return watchEntries(list, "immunization-record-list", (now) => (found = now));
    });
    const shown = $derived(recordListState({ status, statusLabel, conflictLabel, label }, entries));
    $effect(() => {
        if (shown.conflict)
            warnMissingProp(
                "ImmunizationRecordList",
                "conflictLabel",
                conflictLabel,
                "It says none are known and holds an entry: only the entry is shown until you say so in words.",
            );
    });

    $effect(() => {
        warnMissingProp(
            "ImmunizationRecordList",
            "status",
            status,
            "A immunization record list must say whether immunizations are known, none known, not recorded, unavailable, omitted or not applicable.",
        );
        warnMissingProp(
            "ImmunizationRecordList",
            "statusLabel",
            statusLabel,
            "The status needs words a person can read.",
        );
    });
</script>

<!-- ImmunizationRecordList.svelte -->
<ul
    bind:this={list}
    class={["immunization-record-list", className]}
    data-status={shown.status}
    aria-label={shown.name}
    {...restProps}
>
    {#if shown.showItem}<li class="immunization-record-list-status">{shown.words}</li>{/if}
    {@render children?.()}
</ul>
