<script lang="ts">
  import { session } from '../lib/store';
  import ProfileIcon from '../lib/icons/ProfileIcon.svelte';
  import SearchIcon from '../lib/icons/SearchIcon.svelte';
  import ApplyIcon from '../lib/icons/ApplyIcon.svelte';
</script>

<svelte:head>
  <title>JobAuto - Your Automated Job Search Assistant</title>
  <meta name="description" content="Automate your job search and application process with JobAuto. Upload your CV, find jobs, and apply with ease. Save time and land your dream job faster." />
  <meta property="og:title" content="JobAuto - Your Automated Job Search Assistant" />
  <meta property="og:description" content="Automate your job search and application process with JobAuto. Upload your CV, find jobs, and apply with ease. Save time and land your dream job faster." />
</svelte:head>

<div class="hero">
  <h1>Stop Searching, Start Applying</h1>
  <p class="subtitle">
    Your personal, automated job application assistant. Upload your CV, set your
    preferences, and let us handle the repetitive work of applying for jobs.
  </p>
  <a href={$session ? '/jobs' : '/login'} role="button" class="cta-button">Get Started for Free</a>
</div>

<section class="how-it-works">
  <h2>How It Works</h2>
  <div class="steps">
    <div class="step">
      <ProfileIcon />
      <h3>1. Create Your Profile</h3>
      <p>Sign up and upload your CV. Add key information about the jobs you're looking for.</p>
    </div>
    <div class="step">
      <SearchIcon />
      <h3>2. We Find Jobs For You</h3>
      <p>Our system constantly searches for new job postings that match your profile and skills.</p>
    </div>
    <div class="step">
      <ApplyIcon />
      <h3>3. Apply with Ease</h3>
      <p>Review matched jobs and apply with a single click, or enable auto-apply to never miss an opportunity.</p>
    </div>
  </div>
</section>

<section class="benefits">
  <h2>The Ultimate Advantage in Your Job Hunt</h2>
  <div class="cards">
    <div class="card">
      <h3>Automated Applications</h3>
      <p>Save dozens of hours. Our tool can automatically apply to jobs that are a perfect fit for your profile, even while you're offline.</p>
    </div>
    <div class="card">
      <h3>Centralized Tracking</h3>
      <p>No more spreadsheets. Keep track of every application in one place with our simple history dashboard.</p>
    </div>
    <div class="card">
      <h3>Discover More Opportunities</h3>
      <p>We scan multiple sources to find jobs you might have missed, giving you a wider net to cast in your search.</p>
    </div>
    <div class="card">
      <h3>Stay in Control</h3>
      <p>You decide what to apply for. Review matches before applying or set your preferences for full automation. Your job search, your rules.</p>
    </div>
  </div>
</section>

<section class="testimonials">
  <h2>Trusted by Job Seekers</h2>
  <div class="cards">
    <div class="card testimonial-card">
      <p>"This tool was a game-changer. I saved so much time and landed my dream job in weeks!"</p>
      <span>- Alex Johnson, Frontend Developer</span>
    </div>
    <div class="card testimonial-card">
      <p>"I used to spend hours every day on job boards. Now, I just check my history page. Incredible!"</p>
      <span>- Maria Garcia, Product Manager</span>
    </div>
    <div class="card testimonial-card">
      <p>"The auto-apply feature is pure magic. I was getting interviews while I was sleeping."</p>
      <span>- David Chen, Backend Engineer</span>
    </div>
  </div>
</section>

<section class="final-cta">
  <h2>Ready to Revolutionize Your Job Search?</h2>
  <a href={$session ? '/jobs' : '/login'} role="button" class="cta-button">Sign Up Now</a>
</section>

<style>
  .hero {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    height: 100vh;
    width: 100vw;
    position: relative;
    left: 50%;
    right: 50%;
    margin-left: -50vw;
    margin-right: -50vw;
    margin-top: -1.5rem; /* Counteract main content padding */
    background-color: var(--container-bg);
  }
  .subtitle {
    font-size: 1.2rem;
    max-width: 600px;
    margin: 1rem auto 2rem;
    color: #555;
  }
  .cta-button {
    font-size: 1.2rem;
    padding: 1rem 2rem;
  }

  .how-it-works, .benefits, .testimonials, .final-cta {
    padding: 3rem 1rem;
  }

  .final-cta {
    text-align: center;
    background-color: var(--container-bg);
  }

  h2 {
    text-align: center;
    font-size: 2rem;
    margin-bottom: 2.5rem;
  }

  .steps, .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .step, .card {
    background-color: var(--container-bg);
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    text-align: center;
  }

  .step {
    border: 1px solid var(--border-color);
  }

  .step h3 {
    margin-top: 1rem;
  }

  .card h3 {
    color: var(--primary-color);
  }

  .testimonial-card p {
    font-style: italic;
    color: #555;
  }

  .testimonial-card span {
    display: block;
    margin-top: 1rem;
    font-weight: 600;
    color: var(--primary-color);
  }
</style>
