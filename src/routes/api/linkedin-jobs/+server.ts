import { LinkedInJobScraper } from "linkedin-job-scraper";
import { json } from "@sveltejs/kit";

export async function GET() {
  const scraper = new LinkedInJobScraper();

  const jobs = await scraper.search({
    keywords: "Software Engineer",
    location: "United States",
    dateSince: "PAST_WEEK",
  });

  return json(jobs);
}
