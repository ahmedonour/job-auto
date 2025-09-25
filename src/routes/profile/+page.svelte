<script lang="ts">
  import { onMount } from 'svelte';
  import { session } from '../../lib/store';
  import { supabase } from '../../lib/supabaseClient';
  import { goto } from '$app/navigation';

  let loading = true;
  let fullName: string | null = null;
  let cvUrl: string | null = null;
  let uploading = false;

  onMount(async () => {
    if (!$session) {
      goto('/login');
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, cv_url')
      .eq('id', $session.user.id)
      .single();

    if (data) {
      fullName = data.full_name;
      cvUrl = data.cv_url;
    }
    loading = false;
  });

  async function updateProfile() {
    if (!$session) return;
    loading = true;
    const { error } = await supabase.from('profiles').upsert({
      id: $session.user.id,
      full_name: fullName,
      updated_at: new Date(),
    });
    if (error) {
      console.error('Error updating profile:', error.message);
    }
    loading = false;
  }

  async function handleUpload(event: Event) {
    if (!$session) return;
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    uploading = true;
    const { error: uploadError } = await supabase.storage
      .from('cvs')
      .upload(`${$session.user.id}/profile.pdf`, file, { upsert: true });

    if (uploadError) {
      console.error('Error uploading CV:', uploadError.message);
      uploading = false;
      return;
    }

    const { data } = supabase.storage.from('cvs').getPublicUrl(`${$session.user.id}/profile.pdf`);
    cvUrl = data.publicUrl;
    await updateProfile(); // Save the new CV URL to the profile
    uploading = false;
  }
</script>

<h1>Profile</h1>

{#if loading}
  <p>Loading...</p>
{:else}
  <form on:submit|preventDefault={updateProfile}>
    <div>
      <label for="fullName">Full Name</label>
      <input id="fullName" type="text" bind:value={fullName} />
    </div>
    <div>
      <button type="submit" disabled={loading}>Update Profile</button>
    </div>
  </form>

  <h2>Upload CV</h2>
  <p>Please upload your CV in PDF format.</p>
  <input type="file" on:change={handleUpload} accept=".pdf" disabled={uploading} />
  {#if uploading}
    <p>Uploading...</p>
  {/if}

  {#if cvUrl}
    <p>Current CV: <a href={cvUrl} target="_blank" rel="noopener noreferrer">View CV</a></p>
  {/if}
{/if}
