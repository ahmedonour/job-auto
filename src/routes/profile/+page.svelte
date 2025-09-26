<script lang="ts">
  import { onMount } from 'svelte';
  import { session } from '../../lib/store';
  import { supabase } from '../../lib/supabaseClient';
  import { goto } from '$app/navigation';

  let loading = true;
  let fullName: string | null = null;
  let cvUrl: string | null = null;
  let avatarUrl: string | null = null; // New state for custom avatar
  let uploading = false; // For CV upload
  let avatarUploading = false; // For avatar upload

  onMount(async () => {
    if (!$session) {
      goto('/login');
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, cv_url, avatar_url') // Fetch avatar_url
      .eq('id', $session.user.id)
      .single();

    if (data) {
      fullName = data.full_name;
      cvUrl = data.cv_url;
      avatarUrl = data.avatar_url; // Set custom avatar URL
    }
    loading = false;
  });

  async function updateProfile() {
    if (!$session) return;
    loading = true;
    const { error } = await supabase.from('profiles').upsert({
      id: $session.user.id,
      full_name: fullName,
      avatar_url: avatarUrl, // Include avatar_url in upsert
      updated_at: new Date(),
    });
    if (error) {
      console.error('Error updating profile:', error.message);
    }
    loading = false;
  }

  async function handleCvUpload(event: Event) { // Renamed from handleUpload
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

  async function handleAvatarUpload(event: Event) { // New function for avatar upload
    if (!$session) return;
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    avatarUploading = true;
    const fileExtension = file.name.split('.').pop();
    const filePath = `${$session.user.id}/avatar.${fileExtension}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars') // Upload to 'avatars' bucket
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error('Error uploading avatar:', uploadError.message);
      avatarUploading = false;
      return;
    }

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    avatarUrl = data.publicUrl; // Set custom avatar URL
    await updateProfile(); // Save the new avatar URL to the profile
    avatarUploading = false;
  }
</script>

<h1>Profile</h1>

{#if loading}
  <p>Loading...</p>
{:else}
  <div class="profile-card">
    <img src={avatarUrl || $session?.user?.user_metadata?.avatar_url || 'https://via.placeholder.com/150'} alt="Profile Avatar" class="avatar" />
    <h2>{fullName || 'No Name Set'}</h2>

    <form on:submit|preventDefault={updateProfile}>
      <div>
        <label for="fullName">Full Name</label>
        <input id="fullName" type="text" bind:value={fullName} />
      </div>
      <div>
        <button type="submit" disabled={loading}>Update Profile</button>
      </div>
    </form>

    <h2>Profile Picture</h2>
    <p>Upload a custom profile picture.</p>
    <input type="file" on:change={handleAvatarUpload} accept="image/*" disabled={avatarUploading} />
    {#if avatarUploading}
      <p>Uploading avatar...</p>
    {/if}

    <h2>Your CV</h2>
    <p>Please upload your CV in PDF format.</p>
    <input type="file" on:change={handleCvUpload} accept=".pdf" disabled={uploading} />
    {#if uploading}
      <p>Uploading CV...</p>
    {/if}

    {#if cvUrl}
      <p>Last Uploaded CV: <a href={cvUrl} target="_blank" rel="noopener noreferrer">View CV</a></p>
    {:else}
      <p>No CV uploaded yet.</p>
    {/if}
  </div>
{/if}

<style>
  .profile-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    background-color: var(--container-bg);
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    max-width: 500px;
    margin: 0 auto;
  }

  .avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--primary-color);
  }

  form {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  form div {
    width: 100%;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
  }
</style>
