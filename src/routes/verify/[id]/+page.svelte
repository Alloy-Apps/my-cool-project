<script lang="ts">
 import { resolve } from '$app/paths';
 import type { ActionData, PageData } from './$types';

 let { data, form }: { data: PageData; form: ActionData } = $props();

 const r = $derived(data.restaurant);
</script>

<svelte:head>
 <title>Verify #{r.id}</title>
</svelte:head>

<div class="container py-4">
 <div class="d-flex justify-content-between align-items-center mb-3">
  <h1 class="h3 mb-0">Verify #{r.id}</h1>
  <div class="d-flex gap-2">
   <a href={resolve('/queue')} class="btn btn-outline-secondary">Queue</a>
   {#if data.nextId}
    <a href={resolve(`/verify/${data.nextId}`)} class="btn btn-outline-primary">Skip to next</a>
   {/if}
  </div>
 </div>

 {#if form?.error}
  <div class="alert alert-danger">{form.error}</div>
 {/if}

 <div class="row g-4">
  <div class="col-lg-7">
   <div class="card">
    <div class="card-body">
     <h2 class="h4">{r.name}</h2>

     <table class="table table-bordered"><tbody>
       <tr>
        <th style="width: 180px;">City</th>
        <td>{r.city ?? ''}</td>
       </tr>
       <tr>
        <th>Province</th>
        <td>{r.province ?? ''}</td>
       </tr>
       <tr>
        <th>Address</th>
        <td>{r.address ?? ''}</td>
       </tr>
       <tr>
        <th>Website</th>
        <td>
         {#if r.website_url}
          <a href={resolve(r.website_url)} target="_blank" rel="noreferrer">{r.website_url}</a>
         {:else}
          —
         {/if}
        </td>
       </tr>
       <tr>
        <th>Source</th>
        <td>
         {#if r.source_url}
          <a href={resolve(r.source_url)} target="_blank" rel="noreferrer">{r.source_url}</a>
         {:else}
          —
         {/if}
        </td>
       </tr>
       <tr>
        <th>Status</th>
        <td><span class="badge text-bg-secondary">{r.worker_menu_status}</span></td>
       </tr>
       <tr>
        <th>Confidence</th>
        <td>{r.confidence_score}</td>
       </tr>
       <tr>
        <th>Last checked</th>
        <td>{r.last_checked_at ?? '—'}</td>
       </tr>
      </tbody>
     </table>

     <div class="mb-0">
      <label for="evidence" class="form-label"><strong>Evidence text</strong></label>
      <textarea class="form-control" rows="8" readonly>{r.evidence_text ?? ''}</textarea>
     </div>
    </div>
   </div>
  </div>

  <div class="col-lg-5">
   <div class="card">
    <div class="card-body">
     <h3 class="h5">Decision</h3>

     <form method="POST" action="?/save">
      <div class="mb-3">
       <label for="reviewer" class="form-label">Reviewer</label>
       <input class="form-control" type="text" name="reviewer" value="internal" />
      </div>

      <div class="mb-3">
       <label for="decision" class="form-label">Decision</label>
       <select class="form-select" name="decision" required>
        <option value="">Select one</option>
        <option value="yes">yes</option>
        <option value="likely">likely</option>
        <option value="no">no</option>
        <option value="wrong_place">wrong_place</option>
       </select>
      </div>

      <div class="row g-2 mb-3">
       <div class="col">
        <label for="price_from" class="form-label">Price from</label>
        <input class="form-control" type="number" step="0.01" name="price_from" value={r.price_from ?? ''} />
       </div>
       <div class="col">
        <label for="price_to" class="form-label">Price to</label>
        <input class="form-control" type="number" step="0.01" name="price_to" value={r.price_to ?? ''} />
       </div>
      </div>

      <div class="mb-3">
       <label for="weekday_only" class="form-label">Weekday only</label>
       <input class="form-control" type="text" name="weekday_only" value={r.weekday_only ?? ''} placeholder="e.g., Monday to Saturday" />
      </div>

      <div class="mb-3">
       <label for="notes" class="form-label">Notes</label>
       <textarea class="form-control" name="notes" rows="5" value={r.notes ?? ''}></textarea>
      </div>

      <button class="btn btn-success w-100" type="submit">Save & Next</button>
     </form>
    </div>
   </div>

   <div class="card mt-3">
    <div class="card-body">
     <h3 class="h5">Previous logs</h3>

     {#if data.prevLogs.length === 0}
      <div class="text-muted">No previous logs</div>
     {:else}
      <div class="table-responsive">
       <table class="table table-sm table-bordered">
        <thead>
         <tr>
          <th>When</th>
          <th>Decision</th>
          <th>Reviewer</th>
         </tr>
        </thead>
        <tbody>
         {#each data.prevLogs as log (log.id)}
          <tr>
           <td>{log.created_at}</td>
           <td>{log.decision}</td>
           <td>{log.reviewer ?? ''}</td>
          </tr>
         {/each}
        </tbody>
       </table>
      </div>
     {/if}
    </div>
   </div>
  </div>
 </div>
</div>