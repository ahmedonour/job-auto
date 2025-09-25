<script lang="ts">
  import { supabase } from '../../lib/supabaseClient';

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) {
      console.error('Error signing in with Google:', error.message);
    }
  }
</script>

<h1>Login</h1>
<button on:click={signInWithGoogle}>Login with Google</button>
