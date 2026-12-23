/**
 * Free Serial 4U — Stremio Addon (Single-File Cloudflare Worker)
 * Resources: catalog, meta, stream + built-in /configure UI
 * Legal & Official Sources Only: YouTube RSS (ytId), ZEE5/SonyLIV (externalUrl),
 * plus user-supplied authorized YouTube / M3U / M3U8 / MP4 / JSON / Web links.
 */

const ADDON_ID = "com.freeserial4u.indian";
const ADDON_VERSION = "1.0.0";
const ADDON_NAME = "Free Serial 4U";
const PAGE_SIZE = 30;
const FEED_CACHE_TTL = 1800; // 30 minutes

// Verified Official YouTube Channels (UC... IDs)
const BUILTIN_CHANNELS = [
  { key: "dangal",   name: "Dangal TV",   channelId: "UCNzmmbXIbMzlqE8nD1PBXfg", slot: "primetime", time: "7:00 PM - 10:00 PM" },
  { key: "set",      name: "SET India",   channelId: "UCpEhnqL0y41EpW2TvWAHD7Q", slot: "primetime", time: "8:00 PM - 10:30 PM" },
  { key: "sab",      name: "Sony SAB",    channelId: "UC6-F5tO8uklgE9Zy8IvbdFw", slot: "primetime", time: "7:30 PM - 10:00 PM" },
  { key: "zeetv",    name: "Zee TV",      channelId: "UCppHT7SZKKvar4Oc9J4oljQ", slot: "primetime", time: "7:00 PM - 10:30 PM" },
  { key: "colors",   name: "Colors TV",   channelId: "UC55IWqFLDH1Xp7iu1_xknRA", slot: "primetime", time: "7:00 PM - 10:30 PM" },
  { key: "shemaroo", name: "Shemaroo",    channelId: "UCF1JIbMUs6uqoZEY1Haw0GQ", slot: "classic",   time: "Evergreen Archive" }
];

// Official OTT Deep-Link Guide (no DRM scraping — opens official site/app)
const OTT_GUIDE = [
  { id: "tmkoc",       name: "Taarak Mehta Ka Ooltah Chashmah", platform: "SonyLIV", slot: "primetime", time: "Mon-Sat 8:30 PM", genre: "Comedy",  year: "2008", desc: "Gokuldham Society ka sabse popular Hindi comedy serial. Official episodes SonyLIV par dekhein.", url: "https://www.sonyliv.com/shows" },
  { id: "kbc",         name: "Kaun Banega Crorepati",           platform: "SonyLIV", slot: "primetime", time: "Mon-Fri 9:00 PM", genre: "Reality", year: "2000", desc: "Amitabh Bachchan host karte hain India ka iconic quiz show. Official episodes SonyLIV par.", url: "https://www.sonyliv.com/shows" },
  { id: "indianidol",  name: "Indian Idol - Legends Return",    platform: "SonyLIV", slot: "primetime", time: "Sat-Sun 8:00 PM", genre: "Reality", year: "2026", desc: "India ka sabse bada singing reality show. Official stream SonyLIV par dekhein.", url: "https://www.sonyliv.com/shows" },
  { id: "pushpa",      name: "Pushpa Impossible",               platform: "SonyLIV", slot: "primetime", time: "Mon-Sat 9:30 PM", genre: "Drama",   year: "2022", desc: "Pushpa ki inspirational family drama kahani. Official episodes SonyLIV par.", url: "https://www.sonyliv.com/shows" },
  { id: "igs",         name: "Indian Game Show",                platform: "SonyLIV", slot: "primetime", time: "Mon-Fri 8:00 PM", genre: "Comedy",  year: "2026", desc: "Bharti aur Haarsh ke saath full-on comedy challenges. Official episodes SonyLIV par.", url: "https://www.sonyliv.com/shows" },
  { id: "ffh",         name: "Family Full House",               platform: "SonyLIV", slot: "primetime", time: "Sat-Sun 9:00 PM", genre: "Comedy",  year: "2026", desc: "Rohit Sharma ke saath fun family survey game show. Official stream SonyLIV par.", url: "https://www.sonyliv.com/shows" },
  { id: "crimepatrol", name: "Crime Patrol 2026",               platform: "SonyLIV", slot: "classic",   time: "Late Night Slot", genre: "Crime",   year: "2026", desc: "Real-life inspired crime awareness cases. Official episodes SonyLIV par.", url: "https://www.sonyliv.com/shows" },

  { id: "tstt",        name: "Tumm Se Tumm Tak",                platform: "ZEE5",    slot: "primetime", time: "Mon-Sun 8:30 PM", genre: "Drama",   year: "2025", desc: "Zee TV ka popular romantic family drama. Official episodes ZEE5 par dekhein.", url: "https://www.zee5.com/tv-shows" },
  { id: "vasudha",     name: "Vasudha",                         platform: "ZEE5",    slot: "primetime", time: "Mon-Sun 10:00 PM",genre: "Drama",   year: "2024", desc: "Zee TV ka hit prime-time family serial. Official episodes ZEE5 par dekhein.", url: "https://www.zee5.com/tv-shows" },
  { id: "jagadhatri",  name: "Jagadhatri",                      platform: "ZEE5",    slot: "primetime", time: "Mon-Sun 9:00 PM", genre: "Drama",   year: "2025", desc: "Action aur family emotion se bhara daily soap. Official stream ZEE5 par.", url: "https://www.zee5.com/tv-shows" },
  { id: "srgmp",       name: "Sa Re Ga Ma Pa 2026",             platform: "ZEE5",    slot: "primetime", time: "Sat-Sun 9:00 PM", genre: "Reality", year: "2026", desc: "India ka iconic musical talent hunt show. Official episodes ZEE5 par.", url: "https://www.zee5.com/tv-shows" },
  { id: "kumkum",      name: "Kumkum Bhagya",                   platform: "ZEE5",    slot: "classic",   time: "Evergreen Hit",   genre: "Drama",   year: "2014", desc: "Bharat ke sabse lambe chale hit serials mein se ek. Official archive ZEE5 par.", url: "https://www.zee5.com/tv-shows" },
  { id: "kundali",     name: "Kundali Bhagya",                  platform: "ZEE5",    slot: "classic",   time: "Evergreen Hit",   genre: "Drama",   year: "2017", desc: "Classic ZEE5 family drama archive. Official episodes ZEE5 par.", url: "https://www.zee5.com/tv-shows" },
  { id: "pavitra",     name: "Pavitra Rishta",                  platform: "ZEE5",    slot: "classic",   time: "Classic Archive", genre: "Drama",   year: "2009", desc: "Iconic nostalgic Hindi serial. Official episodes ZEE5 par dekhein.", url: "https://www.zee5.com/tv-shows" },
  { id: "mahabharat",  name: "Mahabharat",                      platform: "ZEE5",    slot: "classic",   time: "Classic Archive", genre: "Mythology",year:"1988", desc: "Evergreen Indian mythological epic. Official link ZEE5 par.", url: "https://www.zee5.com/tv-shows" },
  { id: "jodhaakbar",  name: "Jodha Akbar",                     platform: "ZEE5",    slot: "classic",   time: "Classic Archive", genre: "Drama",   year: "2013", desc: "Historical romance aur grand drama. Official episodes ZEE5 par.", url: "https://www.zee5.com/tv-shows" },

  { id: "dangalplay",  name: "Dangal Play (All Free Shows)",    platform: "Dangal Play", slot: "primetime", time: "24x7 Free Official", genre: "Drama", year: "2026", desc: "Mann Atisundar, Mann Sundar aur saare latest Dangal TV shows free aur officially dekhein.", url: "https://www.dangalplay.com/" }
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

const DEFAULT_CONFIG = {
  ch: BUILTIN_CHANNELS.map(c => c.key), // all official YT channels ON
  ott: ["ZEE5", "SonyLIV", "Dangal Play"],
  ns: 1,       // no-shorts filter ON (uses UULF playlist)
  custom: []   // [{ name, url, slot, kind }]
};

// ---------------- Main Router ----------------

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const rawPath = url.pathname.replace(/\/+$/, "") || "/";

    try {
      // Landing page
      if (rawPath === "/") {
        return htmlResponse(renderConfigurePage(url.origin, DEFAULT_CONFIG, true));
      }

      // Parse optional /{config}/ prefix
      let config = DEFAULT_CONFIG;
      let path = rawPath;

      const segs = rawPath.split("/").filter(Boolean);
      if (segs.length > 0 && !["manifest.json", "configure", "catalog", "meta", "stream"].includes(segs[0])) {
        const parsed = decodeConfig(segs[0]);
        if (parsed) {
          config = parsed;
          path = "/" + segs.slice(1).join("/");
        }
      }

      // Configure page
      if (path === "/configure" || path === "/") {
        return htmlResponse(renderConfigurePage(url.origin, config, false));
      }

      // Manifest
      if (path === "/manifest.json") {
        return jsonResponse(buildManifest(config), 3600);
      }

      // Catalog: /catalog/{type}/{id}.json or /catalog/{type}/{id}/{extra}.json
      const catMatch = path.match(/^\/catalog\/([^/]+)\/([^/]+?)(?:\/(.+))?\.json$/);
      if (catMatch) {
        const type = safeDecode(catMatch[1]);
        const catalogId = safeDecode(catMatch[2]);
        const extra = parseExtra(catMatch[3] || "");
        const data = await handleCatalog(type, catalogId, extra, config, ctx);
        return jsonResponse(data, 900);
      }

      // Meta: /meta/{type}/{id}.json
      const metaMatch = path.match(/^\/meta\/([^/]+)\/([^/]+)\.json$/);
      if (metaMatch) {
        const type = safeDecode(metaMatch[1]);
        const id = safeDecode(metaMatch[2]);
        const data = await handleMeta(type, id, config, ctx);
        return jsonResponse(data, 900);
      }

      // Stream: /stream/{type}/{id}.json
      const streamMatch = path.match(/^\/stream\/([^/]+)\/([^/]+)\.json$/);
      if (streamMatch) {
        const type = safeDecode(streamMatch[1]);
        const id = safeDecode(streamMatch[2]);
        const data = await handleStream(type, id, config, ctx);
        return jsonResponse(data, 3600);
      }

      return jsonResponse({ error: "Route not found", hint: "Visit /configure to set up Free Serial 4U" }, 60);
    } catch (err) {
      return jsonResponse({ error: "Internal error", message: String(err && err.message || err) }, 30);
    }
  }
};

// ---------------- Manifest ----------------

function buildManifest(config) {
  const genreOptions = [
    ...BUILTIN_CHANNELS.filter(c => config.ch.includes(c.key)).map(c => c.name),
    ...config.ott,
    "Comedy", "Drama", "Reality", "Crime", "Mythology"
  ];
  const uniqueGenres = [...new Set(genreOptions)];
  const commonExtra = [
    { name: "genre", isRequired: false, options: uniqueGenres },
    { name: "search", isRequired: false },
    { name: "skip", isRequired: false }
  ];

  const catalogs = [
    { type: "series", id: "fs4u_today",     name: "⏰ Aaj ke Latest Episodes",     extra: commonExtra },
    { type: "series", id: "fs4u_week",      name: "📅 Is Hafte ke Episodes",        extra: commonExtra },
    { type: "series", id: "fs4u_primetime", name: "🌙 Prime Time (7 PM - 11 PM)",   extra: commonExtra },
    { type: "series", id: "fs4u_classic",   name: "📺 Classic & Evergreen Shows",   extra: commonExtra }
  ];

  if (config.custom.length > 0) {
    catalogs.push({
      type: "series",
      id: "fs4u_custom",
      name: "🔗 Mere Custom Links",
      extra: [{ name: "search", isRequired: false }, { name: "skip", isRequired: false }]
    });
  }

  return {
    id: ADDON_ID,
    version: ADDON_VERSION,
    name: ADDON_NAME,
    description: "Indian Serials & TV Shows — Time-wise rows, Official Free YouTube Full Episodes (Dangal, SET India, Sony SAB, Zee TV, Colors, Shemaroo), plus ZEE5 & SonyLIV Official Links aur Custom Source Links via /configure.",
    resources: ["catalog", "meta", "stream"],
    types: ["series"],
    idPrefixes: ["fs4u:"],
    catalogs,
    behaviorHints: {
      configurable: true,
      configurationRequired: false,
      adult: false,
      p2p: false
    }
  };
}

// ---------------- Handlers ----------------

async function handleCatalog(type, catalogId, extra, config, ctx) {
  if (type !== "series") return { metas: [] };

  const allItems = await buildAllItems(config, ctx);
  const now = Date.now();
  const H48 = 48 * 3600 * 1000;
  const D7  = 7 * 24 * 3600 * 1000;

  let items = [];
  if (catalogId === "fs4u_today") {
    items = allItems.filter(i => i.source === "yt" && i.ts && (now - i.ts <= H48));
    if (items.length === 0) items = allItems.filter(i => i.source === "yt").slice(0, 20);
  } else if (catalogId === "fs4u_week") {
    items = allItems.filter(i => i.source === "yt" && i.ts && (now - i.ts <= D7));
    if (items.length === 0) items = allItems.filter(i => i.source === "yt");
  } else if (catalogId === "fs4u_primetime") {
    items = allItems.filter(i => i.slot === "primetime");
  } else if (catalogId === "fs4u_classic") {
    items = allItems.filter(i => i.slot === "classic");
  } else if (catalogId === "fs4u_custom") {
    items = allItems.filter(i => i.isCustom);
  }

  // Genre / channel filter
  if (extra.genre) {
    const g = extra.genre.toLowerCase();
    items = items.filter(i =>
      (i.channel && i.channel.toLowerCase() === g) ||
      (i.genres && i.genres.some(x => x.toLowerCase() === g))
    );
  }

  // Search filter
  if (extra.search) {
    const q = extra.search.toLowerCase().trim();
    items = items.filter(i =>
      (i.name && i.name.toLowerCase().includes(q)) ||
      (i.description && i.description.toLowerCase().includes(q)) ||
      (i.channel && i.channel.toLowerCase().includes(q))
    );
  }

  // Sort newest first for time-wise feeds
  if (catalogId === "fs4u_today" || catalogId === "fs4u_week") {
    items.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }

  const skip = Math.max(0, parseInt(extra.skip || "0", 10) || 0);
  const page = items.slice(skip, skip + PAGE_SIZE);

  return { metas: page.map(toMetaPreview) };
}

async function handleMeta(type, id, config, ctx) {
  if (type !== "series" || !id.startsWith("fs4u:")) return { meta: null };

  // Direct single YouTube episode fallback
  if (id.startsWith("fs4u:yt:")) {
    const vid = id.slice("fs4u:yt:".length);
    return {
      meta: {
        id,
        type: "series",
        name: "YouTube Official Episode",
        poster: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        posterShape: "landscape",
        background: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        description: "Official free full episode from YouTube.",
        genres: ["Indian Serial"],
        videos: [{
          id,
          title: "Watch Full Episode",
          season: 1,
          episode: 1,
          thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          released: new Date().toISOString()
        }]
      }
    };
  }

  // OTT Guide item
  if (id.startsWith("fs4u:ott:")) {
    const key = id.slice("fs4u:ott:".length);
    const o = OTT_GUIDE.find(x => x.id === key);
    if (!o) return { meta: null };
    const poster = makePoster(o.name, o.platform);
    return {
      meta: {
        id,
        type: "series",
        name: o.name,
        poster,
        posterShape: "poster",
        background: poster,
        releaseInfo: `${o.year} • ${o.time}`,
        description: `${o.desc}\n\nBroadcast Slot: ${o.time}\nOfficial Platform: ${o.platform}`,
        genres: [o.platform, o.genre, "Indian TV"],
        videos: [{
          id: `fs4u:ext:${b64uEncode(o.url)}`,
          title: `Open ${o.name} on ${o.platform} (Official)`,
          season: 1,
          episode: 1,
          released: new Date().toISOString(),
          overview: `Official ${o.platform} link par episode dekhein.`
        }]
      }
    };
  }

  // Search full built catalog (grouped YT shows, M3U, JSON, links)
  const allItems = await buildAllItems(config, ctx);
  const found = allItems.find(x => x.id === id);
  if (!found) return { meta: null };

  return {
    meta: {
      id: found.id,
      type: "series",
      name: found.name,
      poster: found.poster,
      posterShape: found.posterShape || "landscape",
      background: found.background || found.poster,
      releaseInfo: found.releaseInfo || found.time || "",
      description: found.description || "",
      genres: found.genres || [],
      videos: found.videos && found.videos.length ? found.videos : [{
        id: found.streamId || found.id,
        title: found.name,
        season: 1,
        episode: 1,
        released: found.ts ? new Date(found.ts).toISOString() : new Date().toISOString(),
        thumbnail: found.poster
      }]
    }
  };
}

async function handleStream(type, id, config, ctx) {
  if (type !== "series" || !id.startsWith("fs4u:")) return { streams: [] };

  // YouTube native + browser backup
  if (id.startsWith("fs4u:yt:")) {
    const vid = id.slice("fs4u:yt:".length).replace(/[^a-zA-Z0-9_-]/g, "");
    if (!vid) return { streams: [] };
    return {
      streams: [
        {
          name: "Free Serial 4U\nYouTube HD",
          title: "▶ Official Free Episode (Stremio Player)",
          ytId: vid,
          behaviorHints: { notWebReady: false }
        },
        {
          name: "Free Serial 4U\nWeb Backup",
          title: "🌐 Open on YouTube App / Browser",
          externalUrl: `https://www.youtube.com/watch?v=${vid}`
        }
      ]
    };
  }

  // Direct video / HLS (.mp4 / .m3u8)
  if (id.startsWith("fs4u:direct:")) {
    const directUrl = b64uDecode(id.slice("fs4u:direct:".length));
    if (!isSafeHttpUrl(directUrl)) return { streams: [] };
    return {
      streams: [
        {
          name: "Free Serial 4U\nDirect",
          title: "▶ Play Direct Stream",
          url: directUrl
        }
      ]
    };
  }

  // Official external website/app deep link
  if (id.startsWith("fs4u:ext:")) {
    const extUrl = b64uDecode(id.slice("fs4u:ext:".length));
    if (!isSafeHttpUrl(extUrl)) return { streams: [] };
    return {
      streams: [
        {
          name: "Free Serial 4U\nOfficial Link",
          title: "🌐 Open Official Platform / Website",
          externalUrl: extUrl
        }
      ]
    };
  }

  // If clicked directly on a grouped show ID, return latest episode stream
  const allItems = await buildAllItems(config, ctx);
  const found = allItems.find(x => x.id === id);
  if (found && found.videos && found.videos.length > 0) {
    return handleStream(type, found.videos[0].id, config, ctx);
  }

  return { streams: [] };
}

// ---------------- Data Aggregator ----------------

async function buildAllItems(config, ctx) {
  const results = [];

  // 1. Built-in Official YouTube channels
  const activeChannels = BUILTIN_CHANNELS.filter(c => config.ch.includes(c.key));
  const ytTasks = activeChannels.map(ch =>
    fetchYouTubeChannelShows(ch.name, ch.channelId, null, ch.slot, ch.time, Boolean(config.ns), false, ctx)
  );

  // 2. Custom user sources from /configure
  const customTasks = (config.custom || []).slice(0, 12).map(src =>
    fetchCustomSource(src, Boolean(config.ns), ctx)
  );

  const settled = await Promise.allSettled([...ytTasks, ...customTasks]);
  for (const r of settled) {
    if (r.status === "fulfilled" && Array.isArray(r.value)) {
      results.push(...r.value);
    }
  }

  // 3. Official OTT Guide (ZEE5, SonyLIV, Dangal Play)
  for (const o of OTT_GUIDE) {
    if (!config.ott.includes(o.platform)) continue;
    const poster = makePoster(o.name, o.platform);
    results.push({
      id: `fs4u:ott:${o.id}`,
      name: o.name,
      poster,
      posterShape: "poster",
      background: poster,
      releaseInfo: `${o.year} • ${o.time}`,
      description: o.desc,
      channel: o.platform,
      genres: [o.platform, o.genre, "Indian TV"],
      slot: o.slot,
      source: "ott",
      ts: 0,
      isCustom: false
    });
  }

  return results;
}

// ---------------- YouTube RSS Fetcher + Grouping ----------------

async function fetchYouTubeChannelShows(channelName, channelId, playlistId, slot, timeLabel, noShorts, isCustom, ctx) {
  const urls = [];
  if (playlistId) {
    urls.push(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`);
  } else if (channelId) {
    if (noShorts && channelId.startsWith("UC")) {
      // Unofficial full-length videos playlist (excludes Shorts)
      urls.push(`https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${encodeURIComponent(channelId.slice(2))}`);
    }
    urls.push(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`);
  }

  let xml = "";
  for (const feedUrl of urls) {
    const resText = await cachedFetchText(feedUrl, FEED_CACHE_TTL, ctx);
    if (resText && resText.includes("<entry>")) {
      xml = resText;
      break;
    }
  }

  if (!xml) return [];

  const entries = parseYouTubeAtom(xml);
  const grouped = new Map();

  for (const ep of entries) {
    // Skip obvious Shorts/promos when Shorts filter is enabled
    if (noShorts && /#shorts\b|\bshorts\b|\bpromo\b|\bteaser\b/i.test(ep.title)) {
      continue;
    }
    const showName = extractShowName(ep.title);
    const groupKey = `${channelId || playlistId}:${slugify(showName)}`;
    const thumb = `https://i.ytimg.com/vi/${ep.videoId}/hqdefault.jpg`;
    const epTs = Date.parse(ep.published) || Date.now();

    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, {
        id: `fs4u:show:${b64uEncode(groupKey).slice(0, 28)}`,
        name: showName,
        poster: thumb,
        posterShape: "landscape",
        background: thumb,
        releaseInfo: `${channelName} • ${timeLabel || "Free YouTube"}`,
        description: `${channelName} Official YouTube Channel se free full episodes.\nTime Slot: ${timeLabel || "Latest Uploads"}`,
        channel: channelName,
        genres: [channelName, "Free YouTube", "Indian Serial"],
        slot: slot || "primetime",
        source: "yt",
        ts: epTs,
        isCustom: Boolean(isCustom),
        videos: []
      });
    }

    const show = grouped.get(groupKey);
    if (epTs > show.ts) {
      show.ts = epTs;
      show.poster = thumb;
      show.background = thumb;
    }
    show.videos.push({
      id: `fs4u:yt:${ep.videoId}`,
      title: ep.title,
      season: 1,
      episode: 1,
      released: new Date(epTs).toISOString(),
      thumbnail: thumb,
      overview: ep.description ? ep.description.slice(0, 240) : `Watch on ${channelName} (Official YouTube)`
    });
  }

  // Sort episodes newest first & assign clean sequential episode numbers
  const list = [];
  for (const show of grouped.values()) {
    show.videos.sort((a, b) => Date.parse(b.released) - Date.parse(a.released));
    const total = show.videos.length;
    show.videos = show.videos.map((v, idx) => ({ ...v, episode: total - idx }));
    list.push(show);
  }
  return list;
}

function parseYouTubeAtom(xml) {
  const entries = [];
  const blocks = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const block of blocks) {
    const videoId = matchTag(block, "yt:videoId");
    const title = decodeXml(matchTag(block, "title"));
    const published = matchTag(block, "published");
    const description = decodeXml(matchTag(block, "media:description"));
    if (videoId && title) {
      entries.push({ videoId, title, published, description });
    }
  }
  return entries;
}

function extractShowName(title) {
  // Split typical Indian TV upload formats: "Mann Atisundar | 22 Dec 2026 | Full Episode"
  const parts = title.split(/\s*(?:\||–|—|::)\s*/).filter(Boolean);
  let base = parts.length > 0 ? parts[0].trim() : title.trim();
  // Remove trailing episode/date tags
  base = base.replace(/\s*\b(?:ep(?:isode)?\.?\s*\d+|full\s*episode|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s*\d{0,4})\b.*$/i, "").trim();
  if (base.length < 3) base = title.slice(0, 48).trim();
  return base.slice(0, 65);
}

// ---------------- Custom Source Handlers ----------------

async function fetchCustomSource(src, noShorts, ctx) {
  if (!src || !isSafeHttpUrl(src.url)) return [];
  const name = (src.name || "Custom Source").slice(0, 40);
  const slot = src.slot === "classic" ? "classic" : "primetime";
  const link = src.url.trim();

  // 1. Direct YouTube RSS / Channel / Playlist / @handle URL
  if (isYouTubeUrl(link)) {
    const parsedYt = await resolveYouTubeLink(link, ctx);
    if (parsedYt.channelId || parsedYt.playlistId) {
      return fetchYouTubeChannelShows(name, parsedYt.channelId, parsedYt.playlistId, slot, "Custom YouTube", noShorts, true, ctx);
    }
    if (parsedYt.videoId) {
      const thumb = `https://i.ytimg.com/vi/${parsedYt.videoId}/hqdefault.jpg`;
      return [{
        id: `fs4u:yt:${parsedYt.videoId}`,
        name,
        poster: thumb,
        posterShape: "landscape",
        background: thumb,
        description: `Custom YouTube video: ${name}`,
        channel: name,
        genres: [name, "Custom Link"],
        slot,
        source: "yt",
        ts: Date.now(),
        isCustom: true,
        videos: [{ id: `fs4u:yt:${parsedYt.videoId}`, title: name, season: 1, episode: 1, released: new Date().toISOString(), thumbnail: thumb }]
      }];
    }
  }

  // 2. Direct single video stream (.mp4 / .m3u8)
  if (/\.(m3u8|mp4|mkv|webm)(\?|$)/i.test(link)) {
    const poster = makePoster(name, "Direct Stream");
    return [{
      id: `fs4u:direct:${b64uEncode(link)}`,
      streamId: `fs4u:direct:${b64uEncode(link)}`,
      name,
      poster,
      posterShape: "poster",
      description: `Custom direct stream added via /configure.`,
      channel: name,
      genres: [name, "Custom Stream"],
      slot,
      source: "direct",
      ts: Date.now(),
      isCustom: true
    }];
  }

  // 3. M3U Playlist URL
  if (/\.m3u(\?|$)/i.test(link) || src.kind === "m3u") {
    const text = await cachedFetchText(link, FEED_CACHE_TTL, ctx);
    if (!text) return [];
    return parseM3U(text, name, slot);
  }

  // 4. Custom shows.json feed URL
  if (/\.json(\?|$)/i.test(link) || src.kind === "json") {
    const text = await cachedFetchText(link, FEED_CACHE_TTL, ctx);
    if (!text) return [];
    try {
      const json = JSON.parse(text);
      const arr = Array.isArray(json) ? json : (Array.isArray(json.shows) ? json.shows : []);
      return arr.slice(0, 60).map((item, idx) => normalizeJsonShow(item, name, slot, idx)).filter(Boolean);
    } catch {
      return [];
    }
  }

  // 5. Fallback: Any official website URL opens via externalUrl
  const poster = makePoster(name, "Official Site");
  return [{
    id: `fs4u:ext:${b64uEncode(link)}`,
    streamId: `fs4u:ext:${b64uEncode(link)}`,
    name,
    poster,
    posterShape: "poster",
    description: `Custom official website link: ${link}`,
    channel: name,
    genres: [name, "Custom Link"],
    slot,
    source: "ext",
    ts: Date.now(),
    isCustom: true
  }];
}

function parseM3U(text, sourceName, slot) {
  const lines = text.split(/\r?\n/);
  const items = [];
  let pending = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF:")) {
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i);
      const groupMatch = line.match(/group-title="([^"]+)"/i);
      const title = line.includes(",") ? line.slice(line.lastIndexOf(",") + 1).trim() : "Channel";
      pending = {
        name: title.slice(0, 65),
        logo: logoMatch && isSafeHttpUrl(logoMatch[1]) ? logoMatch[1] : "",
        group: groupMatch ? groupMatch[1].trim() : sourceName
      };
    } else if (!line.startsWith("#") && isSafeHttpUrl(line) && pending) {
      const poster = pending.logo || makePoster(pending.name, sourceName);
      const streamId = `fs4u:direct:${b64uEncode(line)}`;
      items.push({
        id: streamId,
        streamId,
        name: pending.name,
        poster,
        posterShape: pending.logo ? "landscape" : "poster",
        description: `${sourceName} • ${pending.group}`,
        channel: sourceName,
        genres: [sourceName, pending.group],
        slot,
        source: "direct",
        ts: Date.now(),
        isCustom: true
      });
      pending = null;
      if (items.length >= 60) break;
    }
  }
  return items;
}

function normalizeJsonShow(item, sourceName, defaultSlot, idx) {
  if (!item || !item.title) return null;
  let streamId = "";
  if (item.ytId) streamId = `fs4u:yt:${String(item.ytId).replace(/[^a-zA-Z0-9_-]/g, "")}`;
  else if (item.videoUrl && isSafeHttpUrl(item.videoUrl)) streamId = `fs4u:direct:${b64uEncode(item.videoUrl)}`;
  else if (item.externalUrl && isSafeHttpUrl(item.externalUrl)) streamId = `fs4u:ext:${b64uEncode(item.externalUrl)}`;
  else return null;

  const poster = item.poster && isSafeHttpUrl(item.poster) ? item.poster : makePoster(item.title, sourceName);
  const ts = item.date ? (Date.parse(item.date) || Date.now()) : Date.now() - idx * 1000;
  return {
    id: streamId,
    streamId,
    name: String(item.title).slice(0, 65),
    poster,
    posterShape: "poster",
    description: item.description ? String(item.description).slice(0, 300) : `From ${sourceName}`,
    channel: sourceName,
    genres: [sourceName, item.genre || "Indian Serial"],
    slot: item.timeSlot === "classic" ? "classic" : defaultSlot,
    source: item.ytId ? "yt" : "custom",
    ts,
    isCustom: true
  };
}

function isYouTubeUrl(link) {
  return /(?:youtube\.com|youtu\.be)/i.test(link);
}

async function resolveYouTubeLink(link, ctx) {
  try {
    const u = new URL(link);
    const chParam = u.searchParams.get("channel_id");
    if (chParam && /^UC[\w-]{10,}$/.test(chParam)) return { channelId: chParam };

    const plParam = u.searchParams.get("playlist_id") || u.searchParams.get("list");
    if (plParam && /^[A-Za-z0-9_-]{10,}$/.test(plParam)) return { playlistId: plParam };

    const chPath = u.pathname.match(/\/channel\/(UC[\w-]{10,})/);
    if (chPath) return { channelId: chPath[1] };

    const vParam = u.searchParams.get("v");
    if (vParam) return { videoId: vParam };
    if (u.hostname.includes("youtu.be")) {
      const vid = u.pathname.replace(/\//g, "").trim();
      if (vid) return { videoId: vid };
    }

    // Attempt @handle / /c/ / /user/ resolution from page HTML
    const html = await cachedFetchText(link, 86400, ctx);
    if (html) {
      const m = html.match(/"externalId":"(UC[\w-]{20,})"/) || html.match(/channel_id=(UC[\w-]{20,})/);
      if (m) return { channelId: m[1] };
    }
  } catch {}
  return {};
}

// ---------------- Helpers & Edge Cache ----------------

async function cachedFetchText(targetUrl, ttlSeconds, ctx) {
  if (!isSafeHttpUrl(targetUrl)) return "";
  const cacheKey = new Request(`https://cache.freeserial4u.local/${encodeURIComponent(targetUrl)}`);
  const cache = caches.default;

  try {
    const hit = await cache.match(cacheKey);
    if (hit) return await hit.text();
  } catch {}

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; FreeSerial4U/1.0)",
        "Accept": "application/xml, application/json, text/plain, text/html, */*"
      }
    });
    clearTimeout(timer);
    if (!res.ok) return "";
    const text = await res.text();
    if (text && text.length < 2_000_000 && ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(
        cache.put(cacheKey, new Response(text, {
          headers: { "Cache-Control": `public, max-age=${ttlSeconds}` }
        })).catch(() => {})
      );
    }
    return text;
  } catch {
    clearTimeout(timer);
    return "";
  }
}

function toMetaPreview(i) {
  return {
    id: i.id,
    type: "series",
    name: i.name,
    poster: i.poster,
    posterShape: i.posterShape || "landscape",
    description: i.description || "",
    releaseInfo: i.releaseInfo || "",
    genres: i.genres || []
  };
}

function makePoster(title, badge) {
  const txt = encodeURIComponent(`${title.slice(0, 22)}\n[${badge}]`);
  return `https://placehold.co/400x600/121226/ff7b3a.png?text=${txt}`;
}

function matchTag(str, tag) {
  const m = str.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? m[1].trim() : "";
}

function decodeXml(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function slugify(str) {
  const clean = String(str || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return clean || b64uEncode(str).slice(0, 14);
}

function isSafeHttpUrl(val) {
  try {
    const u = new URL(val);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function parseExtra(extraStr) {
  const out = {};
  if (!extraStr) return out;
  for (const part of extraStr.split("&")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = safeDecode(part.slice(0, idx));
    const v = safeDecode(part.slice(idx + 1));
    out[k] = v;
  }
  return out;
}

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}

function b64uEncode(str) {
  const bytes = new TextEncoder().encode(String(str));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64uDecode(b64u) {
  try {
    const norm = String(b64u).replace(/-/g, "+").replace(/_/g, "/");
    const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

function decodeConfig(token) {
  try {
    const raw = b64uDecode(token);
    if (!raw || raw[0] !== "{") return null;
    const obj = JSON.parse(raw);
    return {
      ch: Array.isArray(obj.ch) ? obj.ch.filter(x => BUILTIN_CHANNELS.some(c => c.key === x)) : DEFAULT_CONFIG.ch,
      ott: Array.isArray(obj.ott) ? obj.ott.filter(x => ["ZEE5", "SonyLIV", "Dangal Play"].includes(x)) : DEFAULT_CONFIG.ott,
      ns: obj.ns === 0 ? 0 : 1,
      custom: Array.isArray(obj.custom) ? obj.custom.filter(x => x && isSafeHttpUrl(x.url)).slice(0, 12) : []
    };
  } catch {
    return null;
  }
}

function jsonResponse(data, maxAge = 300) {
  return new Response(JSON.stringify(data), {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`
    }
  });
}

function htmlResponse(html) {
  return new Response(html, {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

// ---------------- Mobile-Friendly /configure UI ----------------

function renderConfigurePage(origin, cfg, isHome) {
  const safeCfgJson = JSON.stringify(cfg).replace(/</g, "\\u003c");
  const channelsJson = JSON.stringify(BUILTIN_CHANNELS.map(c => ({ key: c.key, name: c.name }))).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ADDON_NAME} — Configure</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0d0e1a;color:#f4f4f9;padding:16px}
  .wrap{max-width:640px;margin:0 auto}
  .card{background:#17192d;border:1px solid #2b2f52;border-radius:16px;padding:18px;margin-bottom:14px}
  h1{margin:0 0 6px;font-size:24px;color:#ff8447}
  h2{margin:0 0 10px;font-size:16px;color:#e6e8ff}
  p.sub{margin:0;color:#a5a9cb;font-size:13px;line-height:1.45}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  label.chk{display:flex;align-items:center;gap:8px;background:#101224;padding:10px 12px;border-radius:10px;font-size:14px;border:1px solid #272b4b}
  input[type=checkbox]{width:18px;height:18px;accent-color:#ff6b35}
  input[type=text],input[type=url],select{width:100%;padding:11px 12px;border-radius:10px;border:1px solid #32365c;background:#101224;color:#fff;font-size:14px;margin-bottom:8px}
  button{border:none;border-radius:12px;padding:12px 16px;font-size:14px;font-weight:600;cursor:pointer}
  .btn-main{background:linear-gradient(135deg,#ff6b35,#ff9f43);color:#111;width:100%;font-size:15px}
  .btn-sec{background:#262a4b;color:#fff;width:100%;margin-top:8px}
  .btn-add{background:#2e86de;color:#fff;width:100%}
  .btn-del{background:#c0392b;color:#fff;padding:6px 10px;border-radius:8px;font-size:12px}
  .item{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#101224;padding:10px;border-radius:10px;margin-top:8px;font-size:13px;border:1px solid #272b4b}
  .item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .out{background:#090a14;border:1px dashed #3d4270;border-radius:10px;padding:10px;font-size:12px;word-break:break-all;color:#7ee787;margin-top:10px}
  .badge{display:inline-block;font-size:11px;background:#2a2e54;padding:2px 8px;border-radius:20px;color:#ffd0b0;margin-left:6px}
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>📺 ${ADDON_NAME} <span class="badge">v${ADDON_VERSION}</span></h1>
    <p class="sub">Indian Serials & TV Shows — Time-wise rows, official free YouTube full episodes, ZEE5 & SonyLIV deep-links, aur neeche se <strong>sirf link paste karke</strong> apne custom sources jodein!</p>
    ${isHome ? `<p class="sub" style="margin-top:8px;color:#8ef0a2">✅ Default sab channels built-in hain — seedha niche <b>Open in Stremio</b> dabayein!</p>` : ""}
  </div>

  <div class="card">
    <h2>1. Official YouTube Channels (Free HD)</h2>
    <div class="grid" id="ytBox"></div>
    <label class="chk" style="margin-top:10px">
      <input type="checkbox" id="nsChk"> Shorts / Promos hatao (Full Episodes only)
    </label>
  </div>

  <div class="card">
    <h2>2. Official OTT Guide (Deep-Links)</h2>
    <div class="grid">
      <label class="chk"><input type="checkbox" class="ottChk" value="ZEE5"> ZEE5 Shows</label>
      <label class="chk"><input type="checkbox" class="ottChk" value="SonyLIV"> SonyLIV Shows</label>
      <label class="chk"><input type="checkbox" class="ottChk" value="Dangal Play"> Dangal Play</label>
    </div>
  </div>

  <div class="card">
    <h2>3. Khud ki Site / Channel Link Add Karein</h2>
    <p class="sub" style="margin-bottom:10px">Supported: YouTube Channel/Playlist link, <code>.m3u</code>/<code>.m3u8</code>/<code>.mp4</code>, <code>shows.json</code> URL, ya koi bhi official website link.</p>
    <input type="text" id="cName" placeholder="Naam (jaise: Shemaroo Umang ya Meri Playlist)">
    <input type="url" id="cUrl" placeholder="https://... link paste karein">
    <select id="cSlot">
      <option value="primetime">Time Row: Prime Time</option>
      <option value="classic">Time Row: Classic / Archive</option>
    </select>
    <button type="button" class="btn-add" onclick="addCustom()">+ Source Add Karein</button>
    <div id="customList"></div>
  </div>

  <div class="card">
    <h2>4. Install in Stremio</h2>
    <button type="button" class="btn-main" onclick="installStremio()">🚀 Open in Stremio (Install)</button>
    <button type="button" class="btn-sec" onclick="copyManifest()">📋 Copy Manifest URL</button>
    <div class="out" id="outUrl"></div>
  </div>
</div>

<script>
const ORIGIN = ${JSON.stringify(origin)};
const CHANNELS = ${channelsJson};
let state = ${safeCfgJson};

function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));}
function b64u(str){
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i=0;i<bytes.length;i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");
}

function init(){
  const ytBox = document.getElementById("ytBox");
  ytBox.innerHTML = CHANNELS.map(c =>
    '<label class="chk"><input type="checkbox" class="ytChk" value="'+esc(c.key)+'" '+(state.ch.includes(c.key)?"checked":"")+'> '+esc(c.name)+'</label>'
  ).join("");
  document.getElementById("nsChk").checked = state.ns !== 0;
  document.querySelectorAll(".ottChk").forEach(el => { el.checked = state.ott.includes(el.value); el.onchange = sync; });
  document.querySelectorAll(".ytChk").forEach(el => { el.onchange = sync; });
  document.getElementById("nsChk").onchange = sync;
  renderCustom();
  updateOut();
}

function sync(){
  state.ch = [...document.querySelectorAll(".ytChk:checked")].map(e=>e.value);
  state.ott = [...document.querySelectorAll(".ottChk:checked")].map(e=>e.value);
  state.ns = document.getElementById("nsChk").checked ? 1 : 0;
  updateOut();
}

function addCustom(){
  const name = document.getElementById("cName").value.trim() || "Custom Source";
  const url = document.getElementById("cUrl").value.trim();
  const slot = document.getElementById("cSlot").value;
  if(!/^https?:\\/\\//i.test(url)){ alert("Valid https:// ya http:// link daalein!"); return; }
  if(state.custom.length >= 12){ alert("Maximum 12 custom sources allowed."); return; }
  state.custom.push({ name, url, slot });
  document.getElementById("cName").value = "";
  document.getElementById("cUrl").value = "";
  renderCustom();
  updateOut();
}

function delCustom(i){
  state.custom.splice(i,1);
  renderCustom();
  updateOut();
}

function renderCustom(){
  const box = document.getElementById("customList");
  if(!state.custom.length){ box.innerHTML = ""; return; }
  box.innerHTML = state.custom.map((x,i) =>
    '<div class="item"><span><b>'+esc(x.name)+'</b> — '+esc(x.url)+'</span><button class="btn-del" onclick="delCustom('+i+')">Hatao</button></div>'
  ).join("");
}

function getManifestUrl(){
  if(!state.custom.length && state.ch.length === CHANNELS.length && state.ott.length === 3 && state.ns === 1){
    return ORIGIN + "/manifest.json";
  }
  return ORIGIN + "/" + b64u(JSON.stringify(state)) + "/manifest.json";
}

function updateOut(){
  document.getElementById("outUrl").textContent = getManifestUrl();
}

function installStremio(){
  const m = getManifestUrl().replace(/^https?:\\/\\//i, "stremio://");
  location.href = m;
}

async function copyManifest(){
  const u = getManifestUrl();
  try { await navigator.clipboard.writeText(u); alert("Copied! Stremio Addons search bar mein paste karein."); }
  catch { prompt("Ye link copy karein:", u); }
}

init();
</script>
</body>
</html>`;
}
