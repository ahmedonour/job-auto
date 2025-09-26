CREATE TABLE cv_parsed_data (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE PRIMARY KEY,
  skills TEXT[],
  experience JSONB, -- Store an array of objects for experience entries
  education JSONB,  -- Store an array of objects for education entries
  summary TEXT,
  raw_text TEXT,
  last_parsed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE cv_parsed_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own parsed CV data." ON cv_parsed_data
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own parsed CV data." ON cv_parsed_data
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own parsed CV data." ON cv_parsed_data
  FOR UPDATE USING (auth.uid() = user_id);
