<script lang="ts">
import { resolve } from '$app/paths';
 import type { ActionData } from './$types';
 let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
 <title>Import</title>
</svelte:head>

<div class="container py-4">
 <div class="d-flex justify-content-between align-items-center mb-3">
  <h1 class="h3 mb-0">Import Restaurants</h1>
  <a href={resolve('/queue')} class="btn btn-outline-secondary">Back to queue</a>
 </div>

 <div class="alert alert-secondary">
  Paste TSV rows:<br />
  <div class="alert alert-secondary">
  Paste rows using commas or tabs:<br />
  <code>name address city province website_url source_url evidence_text confidence_score price_from price_to weekday_only notes</code></div><br />
  with TAB between values.
 </div>

 {#if form?.error}
  <div class="alert alert-danger">{form.error}</div>
 {/if}

 <form method="POST" action="?/import">
  <div class="mb-3">
   <textarea
    class="form-control"
    name="raw"
    rows="15"
    placeholder="Trattoria Rossi, Via Roma 10, Milano, MI, https://example.com, https://example.com/menu, Pranzo di lavoro 12 euro, 70"></textarea>
  </div>

  <button class="btn btn-primary" type="submit">Import</button>
 </form>
</div>