<script lang="ts">
  import { onMount } from "svelte";

  let jobs: any[] = [];

  onMount(async () => {
    const response = await fetch("/api/linkedin-jobs");
    jobs = await response.json();
  });
</script>

<h1>LinkedIn Jobs</h1>

{#if jobs.length > 0}
  <ul>
    {#each jobs as job}
      <li>
        <h2>{job.position}</h2>
        <p>{job.company}</p>
        <p>{job.location}</p>
        <a href={job.link} target="_blank">Apply</a>
      </li>
    {/each}
  </ul>
{:else}
  <p>Loading jobs...</p>
{/if}
