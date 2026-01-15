import OpenAI from "openai";

export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENROUTER_BASE_URL!,
    defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "multi-agent-content-pipeline",
    },
});
