<script lang="ts">
  import { onMount } from 'svelte';

  let jobs: any[] = [];
  let loading = false; // Changed to false, as it won't load on mount
  let error: string | null = null;
  let currentPage = 1;
  let totalNumPages = 1; // JSearch API returns num_pages, we'll use this
  let currentQuery = 'developer'; // Default search query
  let currentLocation = 'usa'; // Default search location

  async function fetchJobs(pageNumber: number) {
    loading = true;
    error = null;
    try {
      const response = await fetch(`/jobs?query=${encodeURIComponent(currentQuery)}&location=${encodeURIComponent(currentLocation)}&page=${pageNumber}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || 'Failed to fetch jobs from server endpoint');
      }
      const data = await response.json();
      jobs = data.jobs; // Assuming the server endpoint returns { jobs: [], totalNumPages: X }
      totalNumPages = data.totalNumPages || 1;
      currentPage = pageNumber;
    } catch (e: any) {
      error = e.message;
      console.error('Error fetching jobs:', e);
    } finally {
      loading = false;
    }
  }

  // No automatic fetch on mount anymore
  // onMount(async () => {
  //   fetchJobs(1);
  // });
</script>

<svelte:head>
  <title>Job Listings - {currentQuery} in {currentLocation} | JobAuto</title>
  <meta name="description" content="Browse {currentQuery} jobs in {currentLocation} on JobAuto. Find your next career opportunity with our automated job search assistant." />
  <meta property="og:title" content="Job Listings - {currentQuery} in {currentLocation} | JobAuto" />
  <meta property="og:description" content="Browse {currentQuery} jobs in {currentLocation} on JobAuto. Find your next career opportunity with our automated job search assistant." />
</svelte:head>

<h1>Job Listings</h1>

<div class="job-search-controls">
  <input type="text" bind:value={currentQuery} placeholder="Job title, keywords..." />
  <input type="text" bind:value={currentLocation} placeholder="Location..." />
  <button on:click={() => fetchJobs(1)} disabled={loading}>Get Jobs</button>
</div>

{#if loading}
  <p>Loading jobs...</p>
{:else if error}
  <p>Error: {error}</p>
{:else if jobs.length === 0}
  <p>No jobs found. Try a different search!</p>
{:else}
  <ul>
    {#each jobs as job (job.job_id)}
      <li>
        <a href={`/jobs/${job.job_id}`}>
          <h2>{job.job_title}</h2>
          <p>{job.employer_name}</p>
        </a>
      </li>
    {/each}
  </ul>

  <div class="pagination-controls">
    <button on:click={() => fetchJobs(currentPage - 1)} disabled={currentPage === 1 || loading}>Previous</button>
    {#each Array(totalNumPages) as _, i}
      {#if i < 5 || i === currentPage - 1 || i === totalNumPages - 1} <!-- Show first 5, current, and last page -->
        <button on:click={() => fetchJobs(i + 1)} disabled={currentPage === i + 1 || loading}>
          {i + 1}
        </button>
      {/if}
    {/each}
    <button on:click={() => fetchJobs(currentPage + 1)} disabled={currentPage === totalNumPages || loading}>Next</button>
  </div>
{/if}

<style>
  .job-search-controls {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    flex-wrap: wrap;
  }
  .job-search-controls input {
    flex: 1;
    min-width: 150px;
  }
  .job-search-controls button {
    flex-shrink: 0;
  }

  .pagination-controls {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 2rem;
  }
  .pagination-controls button {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
</style>
