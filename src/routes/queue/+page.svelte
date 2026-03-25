<script lang="ts">
import { resolve } from '$app/paths';
 import type { PageData } from './$types';
 let { data }: { data: PageData } = $props();
</script>

<svelte:head>
 <title>Queue</title>
</svelte:head>

<div class="container py-4">
 <div class="d-flex justify-content-between align-items-center mb-3">
  <h1 class="h3 mb-0">Verification Queue</h1>
  <div class="d-flex gap-2">
   <a class="btn btn-outline-primary" href={resolve('/import')}>Import</a>
  </div>
 </div>

 <form class="row g-2 mb-3" method="GET">
  <div class="col-md-3">
   <select class="form-select" name="status" value={data.filters.status}>
    <option value="unknown">unknown</option>
    <option value="all">all</option>
    <option value="yes">yes</option>
    <option value="likely">likely</option>
    <option value="no">no</option>
    <option value="wrong_place">wrong_place</option>
   </select>
  </div>

  <div class="col-md-3">
   <input class="form-control" name="city" placeholder="City" value={data.filters.city} />
  </div>
  <div class="col-md-4">
   <input class="form-control" name="q" placeholder="Search name/address/evidence" value={data.filters.q} />
  </div>

  <div class="col-md-2 d-grid">
   <button class="btn btn-primary" type="submit">Filter</button>
  </div>
 </form>

 {#if data.error}
  <div class="alert alert-danger">{data.error}</div>
 {/if}

 <div class="mb-3">
  <strong>Total:</strong> {data.total}
 </div>

 <div class="table-responsive">
  <table class="table table-striped table-bordered align-middle">
   <thead>
    <tr>
     <th>ID</th>
     <th>Name</th>
     <th>City</th>
     <th>Address</th>
     <th>Status</th>
     <th>Score</th>
     <th>Open</th>
    </tr> 
   </thead>
   <tbody>
    {#if data.restaurants.length === 0}
     <tr>
      <td colspan="7" class="text-center">No rows</td>
     </tr>
    {:else}
     {#each data.restaurants as r (r.id)}
      <tr>
       <td>{r.id}</td>
       <td>{r.name}</td>
       <td>{r.city ?? ''}</td>
       <td>{r.address ?? ''}</td>
       <td><span class="badge text-bg-secondary">{r.worker_menu_status}</span></td>
       <td>{r.confidence_score}</td>
       <td>
        <a class="btn btn-sm btn-primary" href={resolve(`/verify/${r.id}`)}>Open</a>
       </td>
      </tr>
     {/each}
    {/if}
   </tbody>
  </table>
 </div>
</div>
