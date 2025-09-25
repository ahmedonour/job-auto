<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { session } from '../../../lib/store';
  import { supabase } from '../../../lib/supabaseClient'; // Keep for easyApply
  import { goto } from '$app/navigation';

  let job: any = null;
  let loading = true;
  let applying = false;
  let applied = false;
  let error: string | null = null;

  onMount(async () => {
    const jobId = $page.params.id;

    try {
      const response = await fetch(`/job-details/${jobId}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.details || 'Failed to fetch job details from server endpoint');
      }
      const data = await response.json();
      job = data;
    } catch (e: any) {
      error = e.message;
      console.error('Error fetching job details:', e);
    }
    finally {
      loading = false;
    }

    // Check if already applied (still uses Supabase)
    if ($session && job) {
      const { count } = await supabase
        .from('applications')
        .select('*', { count: 'exact' })
        .eq('user_id', $session.user.id)
        .eq('job_id', job.id);
      if (count && count > 0) {
        applied = true;
      }
    }
  });

  async function easyApply() {
    if (!$session) {
      goto('/login');
      return;
    }

    applying = true;
    const { error: applyError } = await supabase.from('applications').insert({
      user_id: $session.user.id,
      job_id: job.id,
    });

    if (applyError) {
      console.error('Error applying:', applyError.message);
      error = applyError.message;
    } else {
      applied = true;
    }
    applying = false;
  }
</script>

<svelte:head>
  {#if job}
    <title>{job.job_title} at {job.employer_name} | JobAuto</title>
    <meta name="description" content="{job.job_title} position at {job.employer_name}. {job.job_description?.substring(0, 150)}..." />
    <meta property="og:title" content="{job.job_title} at {job.employer_name} | JobAuto" />
    <meta property="og:description" content="{job.job_title} position at {job.employer_name}. {job.job_description?.substring(0, 150)}..." />
  {:else}
    <title>Job Details | JobAuto</title>
    <meta name="description" content="View job details on JobAuto." />
  {/if}
</svelte:head>

{#if loading}
  <p>Loading job details...</p>
{:else if error}
  <p>Error: {error}</p>
{:else if !job}
  <p>Job not found.</p>
{:else}
  <div class="job-details-container">
    <button on:click={() => history.back()} class="back-button">← Back to Jobs</button>
    <div class="job-header">
      {#if job.employer_logo}
        <img src={job.employer_logo} alt={job.employer_name} class="employer-logo" />
      {/if}
      <div>
        <h1>{job.job_title}</h1>
        <h2>{job.employer_name}</h2>
        <p class="job-location">
          {#if job.job_city}{job.job_city}, {/if}
          {#if job.job_state}{job.job_state}, {/if}
          {job.job_country}
          {#if job.job_is_remote}(Remote){/if}
        </p>
        {#if job.job_employment_type}
          <p class="job-type">{job.job_employment_type}</p>
        {/if}
        {#if job.job_posted_at_datetime}
          <p class="job-posted-date">Posted: {job.job_posted_at_datetime}</p>
        {/if}
      </div>
    </div>

    <div class="job-description-section">
      <h3>Job Description</h3>
      <p>{job.job_description}</p>
    </div>

    {#if job.job_highlights && job.job_highlights.length > 0}
      <div class="job-highlights-section">
        <h3>Highlights</h3>
        <ul>
          {#each job.job_highlights as highlight}
            <li>{highlight}</li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if job.job_qualifications && job.job_qualifications.length > 0}
      <div class="job-qualifications-section">
        <h3>Qualifications</h3>
        <ul>
          {#each job.job_qualifications as qualification}
            <li>{qualification}</li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if job.job_responsibilities && job.job_responsibilities.length > 0}
      <div class="job-responsibilities-section">
        <h3>Responsibilities</h3>
        <ul>
          {#each job.job_responsibilities as responsibility}
            <li>{responsibility}</li>
          {/each}
        </ul>
      </div>
    {/if}

    <div class="job-actions">
      {#if applied}
        <p class="applied-message">You have already applied for this job!</p>
      {:else}
        <button on:click={easyApply} disabled={true} class="easy-apply-button">
          {applying ? 'Applying...' : 'Easy Apply'}
          <div class="coming-soon-tag">Coming Soon</div>
        </button>
      {/if}
      {#if job.job_apply_link}
        <a href={job.job_apply_link} target="_blank" rel="noopener noreferrer" role="button" class="external-apply-button">
          View Original Post
        </a>
      {/if}
    </div>
  </div>
{/if}

<style>
  .job-details-container {
    position: relative; /* Needed for absolute positioning of the tag */
    background-color: var(--container-bg);
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }

  .back-button {
    background-color: #f0f0f0;
    color: var(--text-color);
    border: 1px solid var(--border-color);
    margin-bottom: 1.5rem;
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }

  .back-button:hover {
    background-color: #e0e0e0;
  }

  .easy-apply-button {
    background-color: #ccc; /* Gray background */
    color: #555;
    border: 1px solid #bbb;
    position: relative; /* Added for positioning the tag */
    overflow: hidden; /* Hide overflowing tag parts */
  }

  .easy-apply-button:hover {
    background-color: #bbb;
  }

  .coming-soon-tag {
    position: absolute;
    top: 50%;
    left: 50%;
    background-color: #ffc107; /* Yellowish color */
    color: #333;
    padding: 0.05rem 0.2rem; /* Smaller padding */
    font-size: 0.5rem; /* Smaller font size */
    font-weight: 600;
    transform: translate(-50%, -50%) rotate(45deg); /* Center and rotate */
    box-shadow: 0 1px 2px rgba(0,0,0,0.1);
    z-index: 10;
    white-space: nowrap;
    border-radius: 4px; /* Uniform border-radius */
  }

  .job-header {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--border-color);
  }

  .employer-logo {
    width: 80px;
    height: 80px;
    object-fit: contain;
    border-radius: 8px;
    border: 1px solid var(--border-color);
  }

  .job-header h1 {
    margin: 0 0 0.5rem 0;
    font-size: 1.8rem;
    color: var(--text-color);
  }

  .job-header h2 {
    margin: 0 0 0.5rem 0;
    font-size: 1.2rem;
    color: #666;
  }

  .job-location, .job-type, .job-posted-date {
    font-size: 0.9rem;
    color: #888;
    margin: 0;
  }

  .job-description-section,
  .job-highlights-section,
  .job-qualifications-section,
  .job-responsibilities-section {
    margin-bottom: 2rem;
  }

  .job-description-section p {
    line-height: 1.6;
    color: #444;
  }

  .job-highlights-section ul,
  .job-qualifications-section ul,
  .job-responsibilities-section ul {
    list-style: disc;
    margin-left: 1.5rem;
    color: #444;
  }

  .job-highlights-section li,
  .job-qualifications-section li,
  .job-responsibilities-section li {
    margin-bottom: 0.5rem;
  }

  .job-actions {
    display: flex;
    gap: 1rem;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-color);
    justify-content: center;
  }

  .applied-message {
    color: green;
    font-weight: 600;
    font-size: 1.1rem;
  }

  .external-apply-button {
    background-color: #f0f0f0;
    color: var(--text-color);
    border: 1px solid var(--border-color);
  }

  .external-apply-button:hover {
    background-color: #e0e0e0;
  }
</style>
