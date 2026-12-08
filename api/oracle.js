const FALLBACK_ORACLE_POOL = [
  { title: "Katana ZERO", genre: "Action", tags: ["Action"], hltb_hours: 5, release_year: 2019, difficulty: 6, rating: 8.8, vibe: "шедевр" },
  { title: "Elden Ring", genre: "Role-Playing", tags: ["Role-Playing"], hltb_hours: 30, release_year: 2022, difficulty: 9, rating: 9.6, vibe: "шедевр" },
  { title: "Big Rigs: Over the Road Racing", genre: "Racing/Driving", tags: ["Racing/Driving"], hltb_hours: 4, release_year: 2003, difficulty: 2, rating: 1.5, vibe: "треш" },
  { title: "Outer Wilds", genre: "Adventure", tags: ["Adventure"], hltb_hours: 18, release_year: 2019, difficulty: 5, rating: 9.2, vibe: "шедевр" },
  { title: "Balatro", genre: "Strategy", tags: ["Strategy"], hltb_hours: 14, release_year: 2024, difficulty: 6, rating: 9.0, vibe: "хит" },
  { title: "Gothic II", genre: "Role-Playing", tags: ["Role-Playing"], hltb_hours: 28, release_year: 2002, difficulty: 8, rating: 8.9, vibe: "классика" },
  { title: "Ride to Hell: Retribution", genre: "Action", tags: ["Action"], hltb_hours: 7, release_year: 2013, difficulty: 5, rating: 2.0, vibe: "треш" },
  { title: "Celeste", genre: "Platform", tags: ["Platform"], hltb_hours: 8, release_year: 2018, difficulty: 8, rating: 9.1, vibe: "шедевр" },
  { title: "Inscryption", genre: "Strategy", tags: ["Strategy"], hltb_hours: 12, release_year: 2021, difficulty: 5, rating: 8.7, vibe: "хит" },
  { title: "Deadly Premonition", genre: "Horror", tags: ["Horror"], hltb_hours: 16, release_year: 2010, difficulty: 5, rating: 7.4, vibe: "культовый треш" },
  { title: "Vampire Survivors", genre: "Action", tags: ["Action"], hltb_hours: 15, release_year: 2022, difficulty: 4, rating: 8.8, vibe: "хит" },
  { title: "Postal III", genre: "Shooter", tags: ["Shooter"], hltb_hours: 9, release_year: 2011, difficulty: 6, rating: 2.4, vibe: "треш" },
  { title: "Slay the Spire", genre: "Strategy", tags: ["Strategy"], hltb_hours: 20, release_year: 2019, difficulty: 7, rating: 9.0, vibe: "хит" },
  { title: "Amnesia: The Bunker", genre: "Horror", tags: ["Horror"], hltb_hours: 6, release_year: 2023, difficulty: 7, rating: 8.5, vibe: "хит" },
  { title: "FlatOut 2", genre: "Racing/Driving", tags: ["Racing/Driving"], hltb_hours: 8, release_year: 2006, difficulty: 5, rating: 8.3, vibe: "классика" },
  { title: "Gollum: The Lord of the Rings", genre: "Adventure", tags: ["Adventure"], hltb_hours: 9, release_year: 2023, difficulty: 4, rating: 3.2, vibe: "треш" },
  { title: "Disco Elysium", genre: "Role-Playing", tags: ["Role-Playing"], hltb_hours: 25, release_year: 2019, difficulty: 4, rating: 9.4, vibe: "шедевр" },
  { title: "Portal 2", genre: "Puzzle", tags: ["Puzzle"], hltb_hours: 8, release_year: 2011, difficulty: 4, rating: 9.5, vibe: "шедевр" },
  { title: "Sifu", genre: "Beat-em-Up", tags: ["Beat-em-Up"], hltb_hours: 10, release_year: 2022, difficulty: 9, rating: 8.4, vibe: "хит" },
  { title: "Subnautica", genre: "Survival", tags: ["Survival"], hltb_hours: 29, release_year: 2018, difficulty: 6, rating: 9.0, vibe: "хит" },
  { title: "Hades", genre: "Hack-and-Slash", tags: ["Hack-and-Slash"], hltb_hours: 22, release_year: 2020, difficulty: 7, rating: 9.3, vibe: "шедевр" },
  { title: "Bad Rats: the Rats' Revenge", genre: "Puzzle", tags: ["Puzzle"], hltb_hours: 4, release_year: 2009, difficulty: 3, rating: 2.1, vibe: "треш" }
];

const TAG_TO_CATEGORY = [
  { tag: "Shooter", cat: "Shooter" },
  { tag: "Role-Playing", cat: "Role-Playing" },
  { tag: "Puzzle", cat: "Puzzle" },
  { tag: "Strategy", cat: "Strategy" },
  { tag: "Racing", cat: "Racing/Driving" },
  { tag: "Horror", cat: "Horror" },
  { tag: "Adventure", cat: "Adventure" }
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const count = Math.min(30, Math.max(15, parseInt(req.query.count || "22", 10) || 22));

  try {
    const picked = [];
    const seen = new Set();

    // Пробуем набрать случайные игры из Steam по разным тегам
    for (let i = 0; i < 6 && picked.length < count; i++) {
      const randomTag = TAG_TO_CATEGORY[Math.floor(Math.random() * TAG_TO_CATEGORY.length)];
      const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(randomTag.tag)}&l=english&cc=US`;
      const resp = await fetch(url);
      if (!resp.ok) continue;
      const json = await resp.json();
      const items = Array.isArray(json?.items) ? json.items : [];

      for (const it of items.sort(() => Math.random() - 0.5).slice(0, 5)) {
        if (picked.length >= count || seen.has(it.id)) continue;
        seen.add(it.id);
        const hrs = Math.floor(Math.random() * 27) + 4; // 4..30 часов
        const yr = Math.floor(Math.random() * 25) + 2001; // 2001..2025
        const score = it.metascore ? +(parseInt(it.metascore, 10) / 10).toFixed(1) : +(Math.random() * 6 + 3.5).toFixed(1);
        picked.push({
          id: -100000 - it.id - Math.floor(Math.random() * 1000),
          title: it.name,
          genre: randomTag.cat,
          tags: [randomTag.cat],
          hltb_hours: hrs,
          release_year: yr,
          difficulty: Math.floor(Math.random() * 8) + 2,
          rating: score,
          cover_url: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${it.id}/header.jpg`,
          isOraclePick: true
        });
      }
    }

    // Добиваем из разнообразного пула (хиты + треш + старые/новые), чтобы набор был контрастным
    const shuffledFallback = [...FALLBACK_ORACLE_POOL].sort(() => Math.random() - 0.5);
    for (const fb of shuffledFallback) {
      if (picked.length >= count) break;
      picked.push({
        id: -200000 - picked.length - Math.floor(Math.random() * 10000),
        title: fb.title,
        genre: fb.genre,
        tags: fb.tags,
        hltb_hours: fb.hltb_hours,
        release_year: fb.release_year,
        difficulty: fb.difficulty,
        rating: fb.rating,
        cover_url: "",
        isOraclePick: true
      });
    }

    return res.status(200).json({ games: picked.slice(0, count) });
  } catch (e) {
    const fallback = FALLBACK_ORACLE_POOL.slice(0, count).map((fb, idx) => ({
      ...fb,
      id: -300000 - idx,
      cover_url: ""
    }));
    return res.status(200).json({ games: fallback });
  }
}
