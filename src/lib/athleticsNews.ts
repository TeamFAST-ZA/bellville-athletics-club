export interface NewsArticle {
  id: string
  title: string
  source: 'WPA' | 'ASA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
  imageUrl?: string
}

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'application/json, application/rss+xml, application/xml, text/xml, text/html',
}

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim()

const fmtDate = (raw?: string) => {
  if (!raw) return 'Latest'
  const d = new Date(raw)
  return isNaN(d.getTime()) ? 'Latest' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function fetchOgImage(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, { headers: HEADERS, redirect: 'follow', next: { revalidate: 3600 }, signal: AbortSignal.timeout(4500) })
    if (!res.ok) return undefined
    const html = await res.text()
    const og =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
    if (!og || /google\.com|gstatic/i.test(og)) return undefined
    return og.startsWith('http') ? og : new URL(og, res.url || url).toString()
  } catch { return undefined }
}

async function fetchGoogleNewsRss(query: string, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const rssUrl = `https://google.com{encodeURIComponent(query)}&hl=en-ZA&gl=ZA&ceid=ZA:en`
    const res = await fetch(rssUrl, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const xml = await res.text()
    const items = (xml.match(/<item[\s\S]*?<\/item>/gi) || []).slice(0, 5)
    return Promise.all(items.map(async (item, idx) => {
      const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
      const link = clean(get('link'))
      const title = clean(get('title')).replace(/\s+-\s+[^-]+$/, '')
      const publisher = clean(get('source'))
      const img = await fetchOgImage(link)
      return {
        id: `${source}-gn-${idx}`,
        title: title || `${source} News Update`,
        source,
        date: fmtDate(clean(get('pubDate'))),
        url: link,
        excerpt: publisher ? `Coverage via ${publisher} — click to read full athletics report.` : `Latest ${source} track & field update.`,
        imageUrl: img || fallbackImg,
      }
    }))
  } catch { return [] }
}

async function fetchWpPosts(domain: string, source: 'WPA' | 'ASA', fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const res = await fetch(`${domain}/wp-json/wp/v2/posts?per_page=5&_embed`, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const posts = await res.json()
    if (!Array.isArray(posts) || posts.length === 0) return []
    return Promise.all(posts.map(async (p: any, i: number) => {
      const link = p.link || domain
      let img = p._embedded?.['wp:featuredmedia']?.[0]?.source_url || p.content?.rendered?.match(/<img[^>]+src="([^"]+)"/i)?.[1]
      if (!img && link !== domain) img = await fetchOgImage(link)
      return {
        id: `${source}-${p.id || i}`,
        title: clean(p.title?.rendered || `${source} News`),
        source,
        date: fmtDate(p.date),
        url: link,
        excerpt: clean(p.excerpt?.rendered || '').slice(0, 120) + '...',
        imageUrl: img || fallbackImg,
      }
    }))
  } catch { return [] }
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wpaDirect, asaDirect, waNews] = await Promise.all([
    fetchWpPosts('https://wpa.org.za', 'WPA', '/logos/wpa.jpg'),
    fetchWpPosts('https://athleticssa.org.za', 'ASA', '/logos/asa.jpg'),
    fetchGoogleNewsRss('"World Athletics" OR site:worldathletics.org/news', 'World Athletics', '/logos/world-athletics.jpg'),
  ])

  const [wpa, asa] = await Promise.all([
    wpaDirect.length ? Promise.resolve(wpaDirect) : fetchGoogleNewsRss('"Western Province Athletics" OR site:wpa.org.za', 'WPA', '/logos/wpa.jpg'),
    asaDirect.length ? Promise.resolve(asaDirect) : fetchGoogleNewsRss('"Athletics South Africa" OR site:athleticssa.org.za', 'ASA', '/logos/asa.jpg'),
  ])

  const mixed: NewsArticle[] = []
  const max = Math.max(waNews.length, asa.length, wpa.length)
  for (let i = 0; i < max; i++) {
    if (waNews[i]) mixed.push(waNews[i])
    if (asa[i]) mixed.push(asa[i])
    if (wpa[i]) mixed.push(wpa[i])
  }
  return mixed
}
