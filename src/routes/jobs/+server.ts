import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { JSEARCH_API_KEY } from '$env/static/private';
import { supabase } from '$lib/supabaseClient'; // Import supabase client

// Helper function to ensure a value is an array
function ensureArray(value: any): any[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (value === null || value === undefined) {
    return [];
  }
  // If it's a string that looks like a JSON array, try to parse it
  if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch (e) {
      // Fall through to default if parsing fails
    }
  }
  return []; // Default to empty array for non-array, non-null values
}

export const GET: RequestHandler = async ({ url }) => {
  const query = url.searchParams.get('query') || 'developer jobs';
  const location = url.searchParams.get('location') || 'usa';
  const page = url.searchParams.get('page') || '1'; // Get page from URL

  const rapidApiHost = 'jsearch.p.rapidapi.com';
  const rapidApiKey = JSEARCH_API_KEY;

  if (!rapidApiKey) {
    return json({ error: 'JSEARCH_API_KEY not set' }, { status: 500 });
  }

  const currentQueryHash = `${query}-${location}`;

  // 1. Check cache in Supabase first
  try {
    const { data: cachedJobs, error: cacheError } = await supabase
      .from('jobs')
      .select('*')
      .eq('query_hash', currentQueryHash)
      .eq('page', parseInt(page));

    if (cacheError) {
      console.error('Supabase cache read error:', cacheError);
      // Continue to fetch from JSearch if cache read fails
    } else if (cachedJobs && cachedJobs.length > 0) {
      // Assuming all jobs in a cached page have the same total_num_pages
      const totalNumPages = cachedJobs[0].total_num_pages || 1;
      return json({ jobs: cachedJobs, totalNumPages: totalNumPages });
    }
  } catch (e: any) {
    console.error('Error checking cache:', e.message);
    // Continue to fetch from JSearch if cache check fails
  }


  // 2. If not in cache, fetch from JSearch
  const apiUrl = `https://${rapidApiHost}/search?query=${encodeURIComponent(query + ' in ' + location)}&page=${page}&num_pages=1&country=us&date_posted=all`;

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': rapidApiHost,
        'x-rapidapi-key': rapidApiKey,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('JSearch API error:', errorData);
      return json({ error: 'Failed to fetch jobs', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    const jsearchJobs = data.data; // Array of jobs from JSearch
    const totalNumPages = data.search_parameters?.num_pages || 1; // Get total pages from API response

    // 3. Upsert jobs into Supabase (including caching fields)
    if (jsearchJobs && jsearchJobs.length > 0) {
      const mappedJobs = jsearchJobs.map((job: any) => ({
        id: job.job_id, // Use JSearch's job_id as our primary key
        job_title: job.job_title,
        employer_name: job.employer_name,
        employer_logo: job.employer_logo,
        employer_website: job.employer_website,
        job_publisher: job.job_publisher,
        job_employment_type: job.job_employment_type,
        job_description: job.job_description,
        job_apply_link: job.job_apply_link,
        job_apply_is_direct_apply: job.job_apply_is_direct_apply,
        job_apply_quality_score: job.job_apply_quality_score,
        job_posted_at_timestamp: job.job_posted_at_timestamp,
        job_posted_at_datetime: job.job_posted_at_datetime,
        job_city: job.job_city,
        job_state: job.job_state,
        job_country: job.job_country,
        job_latitude: job.job_latitude,
        job_longitude: job.job_longitude,
        job_is_remote: job.job_is_remote,
        job_salary_period: job.job_salary_period,
        job_salary_range: job.job_salary_range,
        job_required_experience: job.job_required_experience,
        job_required_skills: ensureArray(job.job_required_skills), // Ensure array
        job_required_education: job.job_required_education,
        job_experience_in_place_of_education: job.job_experience_in_place_of_education,
        job_min_salary: job.job_min_salary,
        job_max_salary: job.job_max_salary,
        job_benefits: ensureArray(job.job_benefits), // Ensure array
        job_qualifications: ensureArray(job.job_qualifications), // Ensure array
        job_responsibilities: ensureArray(job.job_responsibilities), // Ensure array
        job_highlights: ensureArray(job.job_highlights), // Ensure array
        job_job_title: job.job_job_title,
        job_posting_language: job.job_posting_language,
        job_onet_soc: job.job_onet_soc,
        job_onet_soc_name: job.job_onet_soc_name,
        job_google_link: job.job_google_link,
        job_naics_code: job.job_naics_code,
        job_naics_name: job.job_naics_name,
        // Add caching fields
        page: parseInt(page),
        query_hash: currentQueryHash,
        total_num_pages: totalNumPages, // Store total pages with each job
      }));

      const { error: upsertError } = await supabase.from('jobs').upsert(mappedJobs, { onConflict: 'id' });
      if (upsertError) {
        console.error('Supabase upsert error:', upsertError);
      }
    }

    // Return jobs and totalNumPages to the client
    return json({ jobs: jsearchJobs, totalNumPages: totalNumPages });
  } catch (error: any) {
    console.error('Error fetching jobs:', error.message);
    return json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
};
