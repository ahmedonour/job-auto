import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { JSEARCH_API_KEY } from '$env/static/private';

export const GET: RequestHandler = async ({ params }) => {
  const jobId = params.id;

  const rapidApiHost = 'jsearch.p.rapidapi.com';
  const rapidApiKey = JSEARCH_API_KEY;

  if (!rapidApiKey) {
    return json({ error: 'JSEARCH_API_KEY not set' }, { status: 500 });
  }

  if (!jobId) {
    return json({ error: 'Job ID is required' }, { status: 400 });
  }

  const apiUrl = `https://${rapidApiHost}/job-details?job_id=${jobId}&country=us`;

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
      console.error('JSearch Job Details API error:', errorData);
      return json({ error: 'Failed to fetch job details', details: errorData }, { status: response.status });
    }

    const data = await response.json();
    // JSearch job-details API returns an array, we expect the first element
    return json(data.data[0]);
  } catch (error: any) {
    console.error('Error fetching job details:', error.message);
    return json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
};
