<script module lang="ts">
  import type { Validator } from '@lilydesignsystem/svelte-record-editor';

  /** Checks a whole number typed in a text field; a blank passes. */
  export function wholeNumber<K extends string>(min: number, max: number): Validator<K> {
    return (value) =>
      value === '' || (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= max)
        ? undefined
        : `Enter a whole number from ${min} to ${max}`;
  }
</script>

<script lang="ts" generics="T extends object">
  // RecordList — a list of small records, such as medicines, each added and changed in
  // Lily's record editor. Copied from etc/svelte-record-list/ by
  // bin/svelte-lily-record-editor: change it there.
  import { tick } from 'svelte';
  import { Button } from '@lilydesignsystem/svelte-headless';
  import {
    createRecordDraft,
    RecordEditor,
    RecordEditorDialog,
    type RecordDraft,
    type RecordField
  } from '@lilydesignsystem/svelte-record-editor';

  type Key = Extract<keyof T, string>;

  let {
    records = $bindable<T[]>([]),
    fields,
    blank,
    noun
  }: {
    records?: T[];
    /** The first field names the record in the list. */
    fields: readonly RecordField<Key>[];
    /** A new record. A field that is null here is a number or a date, and is null when blank. */
    blank: T;
    /** What one record is called, such as "medication". */
    noun: string;
  } = $props();

  let open = $state(false);
  let editing = $state<number | null>(null);
  let draft = $state.raw<RecordDraft<Key> | undefined>();
  let list = $state<HTMLElement>();

  function edit(index: number | null) {
    const record = index === null ? blank : records[index];
    const values = fields.map(({ key }) => [key, String(record[key] ?? '')]);
    draft = createRecordDraft<Key>(fields, Object.fromEntries(values));
    editing = index;
    open = true;
  }

  function save(patch: Partial<Record<Key, string>>) {
    const changes = Object.entries<string | undefined>(patch).map(([key, text = '']) => {
      const field = fields.find((f) => f.key === key);
      if (blank[key as Key] !== null) return [key, text];
      return [key, text === '' ? null : field?.kind === 'date' ? text : Number(text)];
    });
    const changed = Object.fromEntries(changes) as Partial<T>;
    records =
      editing === null
        ? [...records, { ...blank, ...changed }]
        : records.map((record, i) => (i === editing ? { ...record, ...changed } : record));
    open = false;
  }

  async function remove(index: number) {
    records = records.filter((_, i) => i !== index);
    await tick();
    list?.querySelector<HTMLElement>('[data-add]')?.focus();
  }

  function shown(field: RecordField<Key>, record: T): string {
    const value = String(record[field.key] ?? '');
    return field.options?.find((option) => option.value === value && value !== '')?.label ?? value;
  }

  const nameOf = (record: T) => shown(fields[0], record) || `Unnamed ${noun}`;

  // The editor has a form of its own, and a form cannot hold another: keep it outside the wizard's.
  function outside(node: HTMLElement) {
    document.body.append(node);
    return () => node.remove();
  }
</script>

<div class="record-list" bind:this={list}>
  {#if records.length === 0}
    <p class="hint">None added.</p>
  {:else}
    <ul>
      {#each records as record, i (i)}
        <li>
          <div>
            <strong>{nameOf(record)}</strong>
            <dl>
              {#each fields.slice(1) as field (field.key)}
                {#if shown(field, record)}
                  <div>
                    <dt>{field.label}:</dt>
                    <dd>{shown(field, record)}</dd>
                  </div>
                {/if}
              {/each}
            </dl>
          </div>
          <div class="record-list-actions">
            <Button label={`Edit ${noun}: ${nameOf(record)}`} onclick={() => edit(i)}>Edit</Button>
            <Button
              label={`Remove ${noun}: ${nameOf(record)}`}
              data-variant="danger"
              onclick={() => remove(i)}
            >
              Remove
            </Button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
  <Button data-add onclick={() => edit(null)}>Add {noun}</Button>
</div>

<div {@attach outside}>
  <RecordEditorDialog
    bind:open
    heading={`${editing === null ? 'Add' : 'Edit'} ${noun}`}
    closeLabel="Close"
    onrequestclose={() => (open = false)}
  >
    {#if draft}
      <RecordEditor
        {draft}
        label={`${editing === null ? 'Add' : 'Edit'} ${noun}`}
        onconfirm={({ patch }) => save(patch)}
        oncancel={() => (open = false)}
      >
        {#snippet actions({ cancel })}
          <div class="record-editor-actions">
            <Button type="submit" data-variant="primary">Done</Button>
            <Button onclick={cancel}>Cancel</Button>
          </div>
        {/snippet}
      </RecordEditor>
    {/if}
  </RecordEditorDialog>
</div>

<style>
  .record-list,
  ul {
    display: grid;
    gap: 0.75rem;
    justify-items: start;
  }
  ul {
    width: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    justify-content: space-between;
    gap: 0.75rem;
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--color-border);
    border-radius: 0.5rem;
  }
  dl {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    margin: 0;
  }
  dl div,
  .record-list-actions {
    display: flex;
    gap: 0.25rem;
  }
  dd {
    margin: 0;
  }
  /* Tailwind's reset takes away the margin that centres a dialog. */
  :global(.record-editor-dialog) {
    margin: auto;
  }
  :global(.record-editor-dialog-heading) {
    font-size: 1.25rem;
    font-weight: 600;
  }
</style>
