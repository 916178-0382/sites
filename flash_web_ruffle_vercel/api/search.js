export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "GET only" });
  }

  const q = String(req.query.q || "").trim().slice(0, 160);
  if (!q) return res.status(400).json({ error: "検索語を入力してください" });

  try {
    const targeted = `${q} (Flash OR SWF)`;
    const endpoint = `https://www.bing.com/search?format=rss&q=${encodeURIComponent(targeted)}`;
    const upstream = await fetch(endpoint, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; FlashSearchVercel/1.0)" },
      signal: AbortSignal.timeout(12000)
    });
    if (!upstream.ok) throw new Error(`検索サービスがHTTP ${upstream.status}を返しました`);

    const xml = await upstream.text();
    const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const decode = (s = "") => s
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
    const strip = (s = "") => decode(s.replace(/<[^>]*>/g, "")).trim();

    const items = blocks.slice(0, 12).map(block => {
      const get = tag => (block.match(new RegExp(`<${tag}>([\\\\s\\\\S]*?)<\\\\/${tag}>`, "i")) || [,""])[1];
      return {
        title: strip(get("title")),
        url: decode(get("link").trim()),
        description: strip(get("description"))
      };
    }).filter(item => /^https?:\/\//i.test(item.url));

    return res.status(200).json({ items });
  } catch (error) {
    return res.status(502).json({ error: error.message || "検索に失敗しました" });
  }
}
