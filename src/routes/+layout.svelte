<script lang="ts">
  import { resolve } from '$app/paths';
  // This imports the Bootstrap CSS we installed earlier
  import 'bootstrap/dist/css/bootstrap.min.css';
  let { children } = $props(); // This is Svelte 5 syntax for page content
</script>

<nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
  <div class="container">
    <a class="navbar-brand" href={resolve('/')}>Verifier Tool</a>
    <div class="navbar-nav">
      <a class="nav-link" href={resolve('/queue')}>Queue</a>
      <a class="nav-link" href={resolve('/import')}>Import Data</a>
    </div>
  </div>
</nav>
"/queue"
<div class="container">
  {@render children()}
</div>

<style>
  /* Optional: make the background slightly grey like a real dashboard */
  :global(body) {
    background-color: #f8f9fa;
  }
</style>