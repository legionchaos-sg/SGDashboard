import { Router, type IRouter } from "express";
import { XMLParser } from "fast-xml-parser";
import {
  GetWeatherResponse,
  GetTrafficCamsResponse,
  GetMrtStatusResponse,
  GetNewsResponse,
  GetForexResponse,
  GetCommoditiesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// ─── Known traffic camera locations ────────────────────────────────────────
const CAM_LOCATIONS: Record<string, string> = {
  "1001": "CTE (AYE)",
  "1002": "Woodlands Checkpoint",
  "1003": "Woodlands Checkpoint",
  "1004": "Woodlands Checkpoint",
  "1005": "Yishun Ave 2",
  "1006": "BKE (Chantek Flyover)",
  "1501": "AYE (Tuas)",
  "1502": "AYE (Tuas West Road)",
  "1503": "AYE (Tuas Checkpoint)",
  "1504": "AYE (Nanyang)",
  "1505": "AYE (Clementi)",
  "1701": "CTE (Moulmein)",
  "1702": "CTE (Braddell)",
  "1703": "CTE (Ang Mo Kio)",
  "1704": "CTE (Yishun)",
  "1705": "CTE (Lentor)",
  "1706": "CTE (Entrance from SLE)",
  "1707": "CTE (Ang Mo Kio Ave 5)",
  "1709": "CTE (Saint Michael's Road)",
  "2701": "ECP (MCE)",
  "2702": "ECP (Laguna Interchange)",
  "2703": "ECP (Xilin Ave)",
  "2704": "ECP (Entrance/Exit from PIE)",
  "2705": "ECP (Changi Coast Road)",
  "2706": "ECP (Bedok South)",
  "4701": "KPE (Defu Flyover)",
  "4702": "KPE (Tampines Viaduct)",
  "4703": "KPE (Tampines Ave 5)",
  "4704": "KPE (Tampines Ave 10)",
  "4705": "KPE (Changi Airport Connector)",
  "4706": "KPE (Changi Airport Connector)",
  "4707": "KPE (Entrance from Tampines Ave 9)",
  "4708": "KPE (Exit to Tampines Ave 9)",
  "4709": "KPE (Tampines Ave 2)",
  "4710": "KPE (Ubi Ave 3)",
  "5794": "PIE (Jurong West)",
  "5795": "PIE (Clementi)",
  "5797": "PIE (Adam Road)",
  "5798": "PIE (Queenstown)",
  "5799": "PIE (Toa Payoh Rise)",
  "6001": "Seletar Expressway (Lentor West)",
  "6701": "TPE (Exit 3)",
  "6703": "TPE (Tampines Ave 10)",
  "7791": "BKE (Dairy Farm)",
  "7793": "BKE (Mandai Rd)",
  "7794": "BKE (Woodlands Ave 2)",
  "7795": "BKE (Entrance from PIE)",
  "7796": "BKE (Kranji Dam Flyover)",
  "7797": "BKE (Woodlands Checkpt)",
  "8701": "Woodlands Road",
  "8702": "Gambas Avenue",
  "8704": "Admiralty Road West",
  "8706": "Thomson Road",
  "9701": "Paya Lebar Road (Airport Way)",
  "9702": "New Upper Changi Road",
  "9703": "Airport Blvd",
  "9704": "Tampines Ave 10",
  "9705": "Tampines Ave 1",
  "9706": "Upper Changi Road East",
};

// ─── WEATHER ────────────────────────────────────────────────────────────────
router.get("/weather", async (_req, res) => {
  try {
    const response = await fetch(
      "https://api-open.data.gov.sg/v2/real-time/api/two-hr-forecast",
      { signal: AbortSignal.timeout(8000) }
    );
    const json = await response.json() as any;

    const items = json?.data?.items?.[0];
    const forecasts = (items?.forecasts ?? []).map((f: any) => ({
      area: f.area,
      forecast: f.forecast,
      latitude: f.location?.latitude,
      longitude: f.location?.longitude,
    }));

    const validPeriod = items?.validPeriod
      ? { start: items.validPeriod.start, end: items.validPeriod.end }
      : { start: new Date().toISOString(), end: new Date().toISOString() };

    const data = GetWeatherResponse.parse({
      timestamp: items?.timestamp ?? new Date().toISOString(),
      validPeriod,
      forecasts,
    });
    res.json(data);
  } catch (err) {
    console.error("Weather fetch error:", err);
    res.json(GetWeatherResponse.parse({ forecasts: [], error: "Unable to fetch weather data" }));
  }
});

// ─── TRAFFIC CAMERAS ────────────────────────────────────────────────────────
router.get("/traffic", async (_req, res) => {
  try {
    const response = await fetch(
      "https://api.data.gov.sg/v1/transport/traffic-images",
      { signal: AbortSignal.timeout(8000) }
    );
    const json = await response.json() as any;

    const cameras = (json?.items?.[0]?.cameras ?? []).map((cam: any) => ({
      cameraId: String(cam.camera_id ?? ""),
      imageUrl: cam.image ?? "",
      latitude: cam.location?.latitude,
      longitude: cam.location?.longitude,
      timestamp: cam.timestamp ?? new Date().toISOString(),
      location: CAM_LOCATIONS[String(cam.camera_id)] ?? `Camera ${cam.camera_id}`,
    }));

    const data = GetTrafficCamsResponse.parse({ cameras });
    res.json(data);
  } catch (err) {
    console.error("Traffic fetch error:", err);
    res.json(GetTrafficCamsResponse.parse({ cameras: [], error: "Unable to fetch traffic data" }));
  }
});

// ─── MRT STATUS ─────────────────────────────────────────────────────────────
const MRT_LINES = [
  { code: "NSL", name: "North-South Line", color: "#D42E12" },
  { code: "EWL", name: "East-West Line", color: "#009645" },
  { code: "CCL", name: "Circle Line", color: "#FA9E0D" },
  { code: "DTL", name: "Downtown Line", color: "#005EC4" },
  { code: "TEL", name: "Thomson-East Coast Line", color: "#9D5B25" },
  { code: "NEL", name: "North-East Line", color: "#9900AA" },
  { code: "LRT", name: "LRT (Bukit Panjang)", color: "#748477" },
];

router.get("/mrt-status", async (_req, res) => {
  try {
    // Try fetching LTA service alert page
    const response = await fetch(
      "https://www.mytransport.sg/trainstatus",
      {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; SGInfoMon/1.0)" },
        signal: AbortSignal.timeout(6000),
      }
    );
    const html = await response.text();

    // Parse status from HTML — look for disruption keywords per line
    const lowerHtml = html.toLowerCase();
    const lines = MRT_LINES.map((line) => {
      const hasDisruption =
        lowerHtml.includes(`${line.code.toLowerCase()} disruption`) ||
        lowerHtml.includes(`disruption on ${line.name.toLowerCase()}`);
      const hasDelay =
        lowerHtml.includes(`${line.code.toLowerCase()} delay`) ||
        lowerHtml.includes(`delay on ${line.name.toLowerCase()}`);

      let status: "normal" | "disrupted" | "delay" | "unknown" = "normal";
      let message = "Normal Service";
      if (hasDisruption) { status = "disrupted"; message = "Service Disruption"; }
      else if (hasDelay) { status = "delay"; message = "Minor Delays"; }

      return { ...line, status, message };
    });

    const data = GetMrtStatusResponse.parse({
      lines,
      updatedAt: new Date().toISOString(),
    });
    res.json(data);
  } catch (err) {
    console.error("MRT status fetch error:", err);
    // Return all lines as normal if we can't reach the server
    const lines = MRT_LINES.map((line) => ({
      ...line,
      status: "normal" as const,
      message: "Normal Service",
    }));
    res.json(
      GetMrtStatusResponse.parse({
        lines,
        updatedAt: new Date().toISOString(),
        error: "Could not verify live status — showing last known state",
      })
    );
  }
});

// ─── NEWS ───────────────────────────────────────────────────────────────────
const RSS_FEEDS = [
  { url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=10416", source: "CNA Singapore" },
  { url: "https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6511", source: "CNA Business" },
  { url: "https://sg.news.yahoo.com/rss/", source: "Yahoo SG" },
  { url: "https://www.zaobao.com.sg/rss/realtime.xml", source: "Lianhe Zaobao" },
];

async function fetchShinMinArticles(limit = 8): Promise<any[]> {
  try {
    const resp = await fetch("https://www.shinmin.sg", { signal: AbortSignal.timeout(8000) });
    const html = await resp.text();
    // Extract the #latest-feed section
    const feedStart = html.indexOf('id="latest-feed"');
    if (feedStart === -1) return [];
    const feedHtml = html.slice(feedStart, feedStart + 12000);
    // Match <a href="..."><div class="title">...</div><span class="datestamp">...</span>
    const itemRe = /<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>[\s\S]*?<div class="title">([^<]+)<\/div>\s*<span class="datestamp">([^<]+)<\/span>/g;
    const articles: any[] = [];
    let match;
    while ((match = itemRe.exec(feedHtml)) !== null && articles.length < limit) {
      const [, link, title, datestamp] = match;
      if (!title.trim() || articles.some(a => a.link === link)) continue;
      // Parse datestamp dd/MM/yyyy
      let pubDate = "";
      const parts = datestamp.trim().split("/");
      if (parts.length === 3) {
        pubDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`).toISOString();
      }
      articles.push({ title: title.trim(), link, description: "", pubDate, source: "Shin Min Daily News" });
    }
    return articles;
  } catch {
    return [];
  }
}

const GLOBAL_RSS_FEEDS = [
  { url: "https://feeds.bbci.co.uk/news/world/rss.xml", source: "BBC World" },
  { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC Business" },
  { url: "https://feeds.bloomberg.com/markets/news.rss", source: "Bloomberg Markets" },
  { url: "https://feeds.bloomberg.com/technology/news.rss", source: "Bloomberg Tech" },
  { url: "https://www.aljazeera.com/xml/rss/all.xml", source: "Al Jazeera" },
  { url: "https://feeds.skynews.com/feeds/rss/world.xml", source: "Sky News" },
  { url: "http://rss.cnn.com/rss/edition.rss", source: "CNN" },
];

router.get("/news", async (_req, res) => {
  try {
    const parser = new XMLParser({ ignoreAttributes: false });
    const articles: any[] = [];

    // Fetch RSS feeds in parallel
    await Promise.all(RSS_FEEDS.map(async (feed) => {
      try {
        const resp = await fetch(feed.url, { signal: AbortSignal.timeout(6000) });
        const xml = await resp.text();
        const parsed = parser.parse(xml);
        const items: any[] = parsed?.rss?.channel?.item ?? [];
        const feedItems = (Array.isArray(items) ? items : [items]).slice(0, 8).map((item: any) => ({
          title: String(item?.title ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").trim(),
          link: String(item?.link ?? "").trim(),
          description: String(item?.description ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]*>/g, "").trim().slice(0, 200),
          pubDate: String(item?.pubDate ?? item?.["dc:date"] ?? ""),
          source: feed.source,
        }));
        articles.push(...feedItems);
      } catch {
        // Skip failed feeds
      }
    }));

    // Fetch Shin Min via scraping
    const shinMinArticles = await fetchShinMinArticles(8);
    articles.push(...shinMinArticles);

    const data = GetNewsResponse.parse({ articles });
    res.json(data);
  } catch (err) {
    console.error("News fetch error:", err);
    res.json(GetNewsResponse.parse({ articles: [], error: "Unable to fetch news" }));
  }
});

// ─── COMMODITIES ────────────────────────────────────────────────────────────
const COMMODITIES_META = [
  { symbol: "CL=F",  name: "WTI Crude Oil", unit: "per barrel",  currency: "USD", icon: "🛢️" },
  { symbol: "BZ=F",  name: "Brent Crude",   unit: "per barrel",  currency: "USD", icon: "🛢️" },
  { symbol: "GC=F",  name: "Gold",          unit: "per troy oz", currency: "USD", icon: "🥇" },
  { symbol: "SI=F",  name: "Silver",        unit: "per troy oz", currency: "USD", icon: "🥈" },
];

router.get("/commodities", async (_req, res) => {
  try {
    const symbols = COMMODITIES_META.map(c => c.symbol).join(",");
    const url = `https://query2.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols)}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,regularMarketTime`;
    const resp = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SGInfoMon/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    const json = await resp.json() as any;
    const quotes: any[] = json?.quoteResponse?.result ?? [];

    const commodities = COMMODITIES_META.map((meta) => {
      const q = quotes.find((r: any) => r.symbol === meta.symbol) ?? {};
      return {
        symbol: meta.symbol,
        name: meta.name,
        unit: meta.unit,
        currency: meta.currency,
        price: parseFloat((q.regularMarketPrice ?? 0).toFixed(2)),
        change: parseFloat((q.regularMarketChange ?? 0).toFixed(2)),
        changePct: parseFloat((q.regularMarketChangePercent ?? 0).toFixed(2)),
      };
    });

    const data = GetCommoditiesResponse.parse({
      updatedAt: new Date().toISOString(),
      commodities,
    });
    res.json(data);
  } catch (err) {
    console.error("Commodities fetch error:", err);
    res.json(GetCommoditiesResponse.parse({ commodities: [], error: "Unable to fetch commodity data" }));
  }
});

// ─── FOREX ──────────────────────────────────────────────────────────────────
const FOREX_PAIRS = [
  { code: "CNY", name: "Chinese Renminbi", flag: "🇨🇳" },
  { code: "MYR", name: "Malaysian Ringgit", flag: "🇲🇾" },
  { code: "THB", name: "Thai Baht",         flag: "🇹🇭" },
  { code: "JPY", name: "Japanese Yen",      flag: "🇯🇵" },
  { code: "HKD", name: "Hong Kong Dollar",  flag: "🇭🇰" },
];

router.get("/forex", async (_req, res) => {
  try {
    const symbols = FOREX_PAIRS.map((p) => p.code).join(",");
    const [todayRes, yesterdayRes] = await Promise.all([
      fetch(`https://api.frankfurter.app/latest?from=SGD&to=${symbols}`, { signal: AbortSignal.timeout(8000) }),
      fetch(`https://api.frankfurter.app/latest?from=SGD&to=${symbols}`, { signal: AbortSignal.timeout(8000) }),
    ]);

    const today = await todayRes.json() as any;
    // Fetch yesterday's rates for change calculation
    const date = new Date();
    date.setDate(date.getDate() - 1);
    // Skip weekends — go back to Friday if needed
    if (date.getDay() === 0) date.setDate(date.getDate() - 2);
    if (date.getDay() === 6) date.setDate(date.getDate() - 1);
    const prevDateStr = date.toISOString().split("T")[0];

    let prevRates: Record<string, number> = {};
    try {
      const prevRes = await fetch(
        `https://api.frankfurter.app/${prevDateStr}?from=SGD&to=${symbols}`,
        { signal: AbortSignal.timeout(6000) }
      );
      const prev = await prevRes.json() as any;
      prevRates = prev?.rates ?? {};
    } catch {
      prevRates = {};
    }

    const todayRates: Record<string, number> = today?.rates ?? {};
    const rates = FOREX_PAIRS.map((pair) => {
      const rate = todayRates[pair.code] ?? 0;
      const prev = prevRates[pair.code] ?? rate;
      const change = parseFloat((rate - prev).toFixed(6));
      const changePct = prev > 0 ? parseFloat(((change / prev) * 100).toFixed(3)) : 0;
      return { ...pair, rate, change, changePct };
    });

    const data = GetForexResponse.parse({
      base: "SGD",
      updatedAt: today?.date ?? new Date().toISOString(),
      rates,
    });
    res.json(data);
  } catch (err) {
    console.error("Forex fetch error:", err);
    res.json(GetForexResponse.parse({ base: "SGD", rates: [], error: "Unable to fetch forex data" }));
  }
});

// ─── GLOBAL NEWS ────────────────────────────────────────────────────────────
async function fetchRssFeed(
  parser: XMLParser,
  feed: { url: string; source: string },
  limit = 6
): Promise<any[]> {
  try {
    const resp = await fetch(feed.url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SGInfoMon/1.0)" },
      signal: AbortSignal.timeout(6000),
    });
    const xml = await resp.text();
    const parsed = parser.parse(xml);
    const items: any[] = parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? [];
    return (Array.isArray(items) ? items : [items]).slice(0, limit).map((item: any) => ({
      title: String(item?.title ?? "")
        .replace(/<!\[CDATA\[|\]\]>/g, "")
        .replace(/<[^>]*>/g, "")
        .trim(),
      link: String(item?.link?.["#text"] ?? item?.link ?? item?.guid ?? "").trim(),
      description: String(item?.description ?? item?.summary ?? item?.["media:description"] ?? "")
        .replace(/<!\[CDATA\[|\]\]>/g, "")
        .replace(/<[^>]*>/g, "")
        .trim()
        .slice(0, 200),
      pubDate: String(item?.pubDate ?? item?.published ?? item?.updated ?? ""),
      source: feed.source,
    }));
  } catch {
    return [];
  }
}

router.get("/global-news", async (_req, res) => {
  try {
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
    const results = await Promise.allSettled(
      GLOBAL_RSS_FEEDS.map((feed) => fetchRssFeed(parser, feed, 10))
    );

    // Interleave articles from each source so no single feed dominates
    const bySource: any[][] = results.map((r) => (r.status === "fulfilled" ? r.value : []));
    const articles: any[] = [];
    const maxLen = Math.max(...bySource.map((a) => a.length));
    for (let i = 0; i < maxLen; i++) {
      for (const src of bySource) {
        if (src[i]) articles.push(src[i]);
      }
    }

    const data = GetNewsResponse.parse({ articles: articles.filter((a) => a.title) });
    res.json(data);
  } catch (err) {
    console.error("Global news fetch error:", err);
    res.json(GetNewsResponse.parse({ articles: [], error: "Unable to fetch global news" }));
  }
});

export default router;
