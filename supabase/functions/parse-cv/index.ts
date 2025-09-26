import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

// Helper function for basic text extraction (placeholder for actual PDF parsing)
function extractInfoFromText(text: string) {
  const skillsMatch = text.match(/skills:?\s*([^\n]+)/i);
  const experienceMatch = text.match(/experience:?\s*([\s\S]+?)(?=education:|\n\n|$)/i);
  const educationMatch = text.match(/education:?\s*([\s\S]+?)(?=skills:|\n\n|$)/i);
  const summaryMatch = text.match(/summary:?\s*([\s\S]+?)(?=skills:|experience:|education:|\n\n|$)/i);

  return {
    skills: skillsMatch ? skillsMatch[1].split(',').map(s => s.trim()) : [],
    experience: experienceMatch ? [{ description: experienceMatch[1].trim() }] : [], // Simplified
    education: educationMatch ? [{ description: educationMatch[1].trim() }] : [],   // Simplified
    summary: summaryMatch ? summaryMatch[1].trim() : '',
    raw_text: text,
  };
}

serve(async (req) => {
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role key for RLS bypass
  );

  if (req.method === 'POST') {
    try {
      const payload = await req.json();
      const { bucketId, name: filePath, eventType } = payload;

      if (eventType === 'OBJECT_INSERT' && bucketId === 'cvs' && filePath.endsWith('.pdf')) {
        const userId = filePath.split('/')[0]; // Assuming filePath is like 'user_id/profile.pdf'

        // Fetch the PDF file from storage (as a Blob)
        const { data: fileData, error: downloadError } = await supabaseClient.storage
          .from('cvs')
          .download(filePath);

        if (downloadError) {
          console.error('Error downloading file:', downloadError);
          return new Response(JSON.stringify({ error: downloadError.message }), { status: 500 });
        }

        // For a real PDF, you'd use a PDF parsing library here.
        // For this prototype, we'll assume it's a text-based PDF or we'll just get raw text.
        // Deno doesn't have a simple built-in PDF parser.
        // This is a placeholder: we'll convert the Blob to text.
        // In a real scenario, you'd integrate a PDF parsing library or an external service.
        const text = await fileData.text(); // This will only work for text-based PDFs

        const parsedInfo = extractInfoFromText(text);

        // Upsert parsed data into cv_parsed_data table
        const { error: upsertError } = await supabaseClient
          .from('cv_parsed_data')
          .upsert({
            user_id: userId,
            skills: parsedInfo.skills,
            experience: parsedInfo.experience,
            education: parsedInfo.education,
            summary: parsedInfo.summary,
            raw_text: parsedInfo.raw_text,
            last_parsed_at: new Date().toISOString(),
          }, { onConflict: 'user_id' });

        if (upsertError) {
          console.error('Error upserting parsed CV data:', upsertError);
          return new Response(JSON.stringify({ error: upsertError.message }), { status: 500 });
        }

        return new Response(JSON.stringify({ message: 'CV parsed and data saved successfully' }), { status: 200 });
      }
    } catch (error) {
      console.error('Edge Function error:', error);
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
  }

  return new Response('Method Not Allowed', { status: 405 });
});
