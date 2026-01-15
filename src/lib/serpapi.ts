import axios from "axios";

export type SerpResult = {
  title: string;
  link: string;
  snippet: string;
  position?: number;
};

export async function serpSearch(query: string, num = 5): Promise<SerpResult[]> {
  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) throw new Error("Missing SERPAPI_API_KEY in .env.local");

  const { data } = await axios.get("https://serpapi.com/search.json", {
    params: {
      engine: "google",
      q: query,
      api_key: apiKey,
      num,
      hl: "en",
    },
    timeout: 30_000,
  });

  const organic = Array.isArray(data?.organic_results) ? data.organic_results : [];

  return organic.slice(0, num).map((r: any) => ({
    title: r.title ?? "",
    link: r.link ?? "",
    snippet: r.snippet ?? "",
    position: r.position,
  }));
}
