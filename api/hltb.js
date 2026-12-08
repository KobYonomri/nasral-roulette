export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const title = String(req.query.title || "").trim();
  if (!title) {
    return res.status(400).json({ error: "Missing title" });
  }

  try {
    // Попытка обратиться к поиску HowLongToBeat
    const searchUrl = "https://howlongtobeat.com/api/search";
    const payload = {
      searchType: "games",
      searchTerms: title.split(/\s+/).filter(Boolean),
      searchPage: 1,
      size: 5,
      searchOptions: {
        games: {
          userId: 0,
          platform: "",
          sortCategory: "popular",
          rangeCategory: "main",
          rangeTime: { min: null, max: null },
          gameplay: { perspective: "", flow: "", length: "" },
          rangeYear: { min: "", max: "" },
          modifier: ""
        },
        users: { sortCategory: "postcount" },
        lists: { sortCategory: "follows" },
        filter: "",
        sort: 0,
        randomizer: 0
      }
    };

    const response = await fetch(searchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Referer": "https://howlongtobeat.com/",
        "Origin": "https://howlongtobeat.com"
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data = await response.json();
      const first = Array.isArray(data?.data) ? data.data[0] : null;
      if (first) {
        // HLTB отдаёт время в секундах (comp_main / comp_all)
        const sec = first.comp_main || first.comp_all || 0;
        const hours = sec > 0 ? +(sec / 3600).toFixed(1) : null;
        if (hours && hours > 0) {
          return res.status(200).json({
            title: first.game_name || title,
            hltb_hours: hours,
            source: "howlongtobeat"
          });
        }
      }
    }
  } catch (e) {
    // Если HLTB заблокировал запрос с сервера — переходим к безопасному ответу
  }

  return res.status(200).json({
    title,
    hltb_hours: null,
    source: "fallback_manual"
  });
}
