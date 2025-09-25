<script lang="ts">
  import { onMount } from 'svelte';
  import { session } from '../../lib/store';
  import { supabase } from '../../lib/supabaseClient';
  import { goto } from '$app/navigation';

  let applications: any[] = [];
  let loading = true;

  onMount(async () => {
    if (!$session) {
      goto('/login');
      return;
    }

    const { data, error } = await supabase
      .from('applications')
      .select(`
        status,
        applied_at,
        jobs (*)
      `)
      .eq('user_id', $session.user.id)
      .order('applied_at', { ascending: false });

    if (data) {
      applications = data;
    }
    loading = false;
  });
</script>

<h1>Application History</h1>

{#if loading}
  <p>Loading history...</p>
{:else if applications.length === 0}
  <p>You haven't applied to any jobs yet.</p>
{:else}
  <ul>
    {#each applications as app (app.id)}
      <li>
        <a href={`/jobs/${app.jobs.id}`}>
          <h2>{app.jobs.title}</h2>
          <p>{app.jobs.company}</p>
        </a>
        <p>Status: {app.status}</p>
        <p>Applied on: {new Date(app.applied_at).toLocaleDateString()}</p>
      </li>
    {/each}
  </ul>
{/if}


