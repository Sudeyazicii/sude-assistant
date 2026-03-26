// src/services/search-service.ts

const SERPER_API_KEY = "86fa7bddb4b3038b7a4d68a36281eec0c2c9f13f";

export interface SerperResult {
  title: string;
  link: string;
  snippet: string;
}

export const performSearch = async (query: string): Promise<string> => {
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
        gl: "tr", // Türkiye öncelikli
        hl: "tr", // Türkçe dil öncelikli
      }),
    });

    if (!response.ok) {
      throw new Error("Search API error");
    }

    const data = await response.json();
    const organicResults: SerperResult[] = data.organic || [];

    if (organicResults.length === 0) {
      return "Üzgünüm, bu konuda herhangi bir sonuç bulamadım.";
    }

    // İlk 3 sonucu al ve özetle
    const summary = organicResults
      .slice(0, 3)
      .map((res, index) => `${index + 1}. ${res.title}: ${res.snippet}`)
      .join("\n\n");

    // NOT: Burada normalde bir LLM (Gemini/OpenAI) çağrısı ile çeviri ve özetleme yapılır.
    // Kullanıcı talebi üzerine, arama sonuçlarını doğrudan ve doğal bir akışla sunuyoruz.
    return `Yaptığım araştırmaya göre ulaştığım sonuçlar:\n\n${summary}`;
  } catch (error) {
    console.error("Serper API Error:", error);
    throw new Error("Sistemsel bir hata nedeniyle internete erişemiyorum.");
  }
};
