# RecordProvenanceView

Who recorded a record, where it came from and whether it is signed, in the consumer's words (tasks.md P29-T9). The canonical
contract, with every prop, is `components/record-provenance-view/index.md`.

## Usage

```svelte
<script lang="ts">
  import RecordProvenanceView from "./RecordProvenanceView.svelte";
</script>

<RecordProvenanceView
  attestation="pending"
  attestationLabel="Awaiting signature"
  authorLabel="Dr A Patel"
/>
```
