-- Drop existing jobs table if it exists and recreate
DROP TABLE IF EXISTS jobs CASCADE;

CREATE TABLE jobs (
  id TEXT PRIMARY KEY, -- JSearch job_id will be stored here
  job_title TEXT NOT NULL,
  employer_name TEXT,
  employer_logo TEXT,
  employer_website TEXT,
  job_publisher TEXT,
  job_employment_type TEXT,
  job_description TEXT,
  job_apply_link TEXT,
  job_apply_is_direct_apply BOOLEAN,
  job_apply_quality_score INTEGER,
  job_posted_at_timestamp BIGINT,
  job_posted_at_datetime TEXT,
  job_city TEXT,
  job_state TEXT,
  job_country TEXT,
  job_latitude NUMERIC,
  job_longitude NUMERIC,
  job_is_remote BOOLEAN,
  job_salary_period TEXT,
  job_salary_range TEXT,
  job_required_experience TEXT,
  job_required_skills TEXT[],
  job_required_education TEXT,
  job_experience_in_place_of_education BOOLEAN,
  job_min_salary NUMERIC,
  job_max_salary NUMERIC,
  job_benefits TEXT[],
  job_qualifications TEXT[],
  job_responsibilities TEXT[],
  job_highlights TEXT[],
  job_job_title TEXT, -- This seems redundant with job_title, but keeping for direct mapping
  job_posting_language TEXT,
  job_onet_soc TEXT,
  job_onet_soc_name TEXT,
  job_google_link TEXT,
  job_naics_code TEXT,
  job_naics_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  -- New fields for caching
  page INTEGER,
  query_hash TEXT,
  total_num_pages INTEGER -- New field to store total pages for the cached query
);

-- Re-create policies for jobs (if they were dropped)
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Jobs are viewable by everyone." ON jobs
  FOR SELECT USING (true);
