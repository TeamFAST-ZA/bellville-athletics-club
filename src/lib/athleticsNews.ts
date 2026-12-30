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

async function fetchGoogleNewsRss(query: string, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const base = ['https://news.google', 'com/rss/search?q='].join('.')
    const res = await fetch(`${base}${encodeURIComponent(query)}&hl=en-ZA&gl=ZA&ceid=ZA:en`, {
      headers: HEADERS,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return []
    const xml = await res.text()
    const items = (xml.match(/<item[\s\S]*?<\/item>/gi) || []).slice(0, 5)
    return items.map((item, idx) => {
      const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
      const link = clean(get('link'))
      const title = clean(get('title')).replace(/\s+-\s+[^-]+$/, '')
      const publisher = clean(get('source'))
      return {
        id: `${source}-gn-${idx}`,
        title: title || `${source} News Update`,
        source,
        date: fmtDate(clean(get('pubDate'))),
        url: link,
        excerpt: publisher ? `Via ${publisher} — click to read full story.` : `Latest ${source} track & field update.`,
        imageUrl: fallbackImg,
      }
    })
  } catch { return [] }
}

async function fetchAsaArticles(): Promise<NewsArticle[]> {
  try {
    const res = await fetch('https://athleticssa.org.za', { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const html = await res.text()
      const matches = [...html.matchAll(/<a[^>]+href="(https:\/\/athleticssa\.org\.za\/[^"#?]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
      const seen = new Set<string>()
      const list: NewsArticle[] = []
      for (const m of matches) {
        const url = m[1]
        const title = clean(m[2])
        if (title.length < 18 || /read more|see more|contact|rules|regulations/i.test(title) || seen.has(title)) continue
        seen.add(title)
        list.push({
          id: `ASA-web-${list.length}`,
          title,
          source: 'ASA',
          date: 'Athletics SA',
          url,
          excerpt: 'Official news & competition coverage from Athletics South Africa.',
          imageUrl: '/logos/asa.jpg',
        })
        if (list.length >= 5) break
      }
      if (list.length > 0) return list
    }
  } catch {}
  return fetchGoogleNewsRss('"Athletics South Africa"', 'ASA', '/logos/asa.jpg')
}

async function fetchWpaArticles(): Promise<NewsArticle[]> {
  try {
    const res = await fetch('https://wpa.org.za', { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const posts = await res.json()
      if (Array.isArray(posts) && posts.length > 0) {
        return posts.map((p: any, i: number) => ({
          id: `WPA-${p.id || i}`,
          title: clean(p.title?.rendered || 'WPA News'),
          source: 'WPA' as const,
          date: fmtDate(p.date),
          url: p.link || 'https://wpa.org.za',
          excerpt: clean(p.excerpt?.rendered || '').slice(0, 120) + '...',
          imageUrl: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || '/logos/wpa.jpg',
        }))
      }
    }
  } catch {}
  return fetchGoogleNewsRss('"Western Province Athletics"', 'WPA', '/logos/wpa.jpg')
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wa, asa, wpa] = await Promise.all([
    fetchGoogleNewsRss('"World Athletics" track field', 'World Athletics', '/logos/world-athletics.jpg'),
    fetchAsaArticles(),
    fetchWpaArticles(),
  ])

  const mixed: NewsArticle[] = []
  const max = Math.max(wa.length, asa.length, wpa.length)
  for (let i = 0; i < max; i++) {
    if (wa[i]) mixed.push(wa[i])
    if (asa[i]) mixed.push(asa[i])
    if (wpa[i]) mixed.push(wpa[i])
  }
  return mixed
}
