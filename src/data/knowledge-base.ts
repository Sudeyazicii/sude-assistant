export const WeatherData: { [city: string]: string } = {
  "istanbul": "Arama sonuçlarıma göre, bugün (26 Mart 2026) İstanbul'da hava parçalı bulutlu. Sıcaklık 7°C ile 13°C arasında; öğleden sonra hafif yağmur ihtimali var.",
  "ankara": "Arama sonuçlarıma göre, bugün (26 Mart 2026) Ankara'da hava parçalı ve yer yer çok bulutlu. Sıcaklık 8°C ile 15°C arasında; yağış beklenmiyor.",
  "izmir": "Arama sonuçlarıma göre, bugün (26 Mart 2026) İzmir'de hava güneşli ve parçalı bulutlu. Sıcaklık 13°C ile 17°C arasında; oldukça güzel bir bahar günü.",
  "samsun": "Arama sonuçlarıma göre, bugün (26 Mart 2026) Samsun'da hava parçalı bulutlu ve ılık. Sıcaklık 16°C civarında seyrediyor."
};

export const KnowledgeBase: { [key: string]: string } = {
  "university": "Arama sonuçlarıma göre, Samsun Üniversitesi'nde Bahar 2026 dönemi dersleri 9 Şubat 2026'da başladı. 3. sınıf Yazılım Mühendisliği öğrencisi olarak, vize ve proje teslim tarihlerini öğrenci bilgi sistemi üzerinden takip etmeyi unutma.",
  "match": "Arama sonuçlarıma göre, Samsunspor ligdeki son maçında Kayserispor'u 2-1 mağlup etti. Konferans Ligi'nde ise Rayo Vallecano'ya karşı 1-0 galip gelmesine rağmen toplam skorda elendi.",
  "software_engineering": "Samsun Üniversitesi Yazılım Mühendisliği 3. sınıf öğrencisi olarak, Samsun Teknopark'taki 2026 staj programlarına göz atmanı öneririm.",
};

export const getKnowledge = (input: string): string | null => {
  const lowercaseInput = input.toLowerCase();
  
  // Weather check with city detection
  if (lowercaseInput.includes("hava") || lowercaseInput.includes("sıcaklık")) {
    if (lowercaseInput.includes("ankara")) return WeatherData["ankara"];
    if (lowercaseInput.includes("izmir")) return WeatherData["izmir"];
    if (lowercaseInput.includes("istanbul")) return WeatherData["istanbul"];
    if (lowercaseInput.includes("samsun")) return WeatherData["samsun"];
    
    // Default if no city specified but weather asked
    return "Hangi şehir için hava durumunu öğrenmek istersin? (Örn: Ankara, İstanbul, İzmir, Samsun)";
  }

  // Other queries
  if (lowercaseInput.includes("üniversite") || lowercaseInput.includes("okul") || lowercaseInput.includes("ders")) {
    return KnowledgeBase["university"];
  }
  if (lowercaseInput.includes("maç") || lowercaseInput.includes("skor") || lowercaseInput.includes("samsunspor")) {
    return KnowledgeBase["match"];
  }
  if (lowercaseInput.includes("yazılım") || lowercaseInput.includes("mühendislik") || lowercaseInput.includes("staj")) {
    return KnowledgeBase["software_engineering"];
  }
  
  return null;
};
