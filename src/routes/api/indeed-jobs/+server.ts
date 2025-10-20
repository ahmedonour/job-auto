import { query } from "indeed-scraper";
import { json } from "@sveltejs/kit";

export async function GET() {
  const jobs = await query({
    host: "ae.indeed.com",
    query: "Software Engineer",
    city: "Dubai",
    radius: "25",
    jobType: "fulltime",
    sort: "date",
  });

  return json(jobs);
}
