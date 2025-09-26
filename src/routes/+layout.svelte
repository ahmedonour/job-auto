<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { session } from '../lib/store';
  import { supabase } from '../lib/supabaseClient';
  import type { Session } from '@supabase/supabase-js';
  import logo from '$lib/assets/logo.png';

  onMount(() => {
    supabase.auth.getSession().then(({ data }) => {
      session.set(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      session.set(newSession);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  });

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error.message);
    }
  }
</script>

<svelte:head>
  <title>JobAuto - Automated Job Application</title>
  <meta name="description" content="Automate your job search and application process with JobAuto. Upload your CV, find jobs, and apply with ease." />
  <meta property="og:title" content="JobAuto - Automated Job Application" />
  <meta property="og:description" content="Automate your job search and application process with JobAuto. Upload your CV, find jobs, and apply with ease." />
  <meta property="og:type" content="website" />
  <link rel="icon" href="/favicon.jpg" type="image/jpeg">
  <!-- Add og:image and og:url if you have them -->
  <!-- <meta property="og:image" content="[URL to an image for social sharing]" /> -->
  <!-- <meta property="og:url" content="[Canonical URL of your site]" /> -->
</svelte:head>

<header>
  <a href="/" class="logo">
    <img src={logo} alt="Job Auto logo" />
    <span>JobAuto</span>
  </a>
  <nav>
    <a href="/jobs">Jobs</a>
    {#if $session}
      <a href="/profile">Profile</a>
      <a href="/history">History</a>
    {/if}
  </nav>
  <div class="auth-buttons">
    {#if $session}
      <span>{$session.user.email}</span>
      <button on:click={signOut}>Logout</button>
    {:else}
      <a href="/login" role="button">Login</a>
    {/if}
  </div>
</header>

<main>
  <slot />
</main>

<footer>
  <p>&copy; 2025 JobAuto. All rights reserved.</p>
</footer>

<style>
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    background-color: #f0f0f0;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    font-size: 1.2rem;
  }
  .logo img {
    height: 32px;
  }
  nav {
    flex-grow: 1;
    display: flex;
    justify-content: center;
    gap: 2rem;
  }
  .auth-buttons {
    display: flex;
    gap: 1rem;
    align-items: center;
  }
  footer {
    text-align: center;
    padding: 2rem 1rem;
    background-color: var(--container-bg);
    margin-top: 3rem;
    border-top: 1px solid var(--border-color);
    color: #777;
  }
</style>
