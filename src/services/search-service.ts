// src/services/search-service.ts

const SERPER_API_KEY = "86fa7bddb4b3038b7a4d68a36281eec0c2c9f13f";

export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
}

export interface SearchResponse {
  text: string;
  results?: SerperResult[];
}

export const performSearch = async (query: string): Promise<SearchResponse> => {
  console.log(`[Serper] Searching for: ${query}`);

  try {
    const response = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: query,
        gl: "tr",
        hl: "tr",
      }),
    });

    if (!response.ok) {
      throw new Error("Search API error");
    }

    const data = await response.json();
    const organicResults: SerperResult[] = data.organic || [];

    if (organicResults.length === 0) {
      return { text: "Üzgünüm, bu konuda herhangi bir sonuç bulamadım." };
    }

    return {
      text: "Yaptığım araştırmaya göre ulaştığım bazı sonuçlar aşağıdadır:",
      results: organicResults.slice(0, 3), // Pass top 3 structured results
    };
  } catch (error) {
    console.error("Serper API Error:", error);
    return { text: "Sistemsel bir hata nedeniyle internete erişemiyorum." };
  }
};
