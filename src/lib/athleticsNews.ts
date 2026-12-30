export interface NewsArticle {
  id: string
  title: string
  source: 'WPA' | 'ASA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
  imageUrl?: string
}

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7',
  'Accept-Language': 'en-US,en;q=0.9',
}

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim()

const fmtDate = (raw?: string) => {
  if (!raw) return 'Latest'
  const d = new Date(raw)
  return isNaN(d.getTime()) ? 'Latest' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function fetchOfficialWorldAthletics(): Promise<NewsArticle[]> {
  try {
    const waUrl = ['https://worldathletics', 'org/news'].join('.')
    const res = await fetch(waUrl, { headers: BROWSER_HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) })
    if (!res.ok) return []
    const html = await res.text()

    // 1. Parse World Athletics Next.js __NEXT_DATA__ JSON payload directly
    const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i)
    if (nextDataMatch) {
      const jsonText = nextDataMatch[1]
      const articles: NewsArticle[] = []
      const seen = new Set<string>()
      const walk = (node: any) => {
        if (!node || typeof node !== 'object' || articles.length >= 4) return
        if (node.title && node.slug && (node.contentType === 'news' || node.standfirst || node.imageUrl || node.media)) {
          const slug = String(node.slug).replace(/^\/+/, '')
          const fullUrl = slug.startsWith('http') ? slug : `https://worldathletics.org{slug.replace(/^news\//, '')}`
          if (!seen.has(fullUrl)) {
            seen.add(fullUrl)
            const rawImg = node.imageUrl || node.image?.url || node.media?.url || ''
            const img = rawImg ? (rawImg.startsWith('http') ? rawImg : `https://iaaf.org{rawImg}`) : '/logos/world-athletics.jpg'
            articles.push({
              id: `WA-cms-${articles.length}`,
              title: clean(String(node.title)),
              source: 'World Athletics',
              date: fmtDate(node.publishDate || node.date),
              url: fullUrl,
              excerpt: clean(String(node.standfirst || node.summary || 'Official report from World Athletics.')).slice(0, 120) + '...',
              imageUrl: img,
            })
          }
        }
        if (Array.isArray(node)) node.forEach(walk)
        else Object.values(node).forEach(walk)
      }
      try { walk(JSON.parse(jsonText)) } catch {}
      if (articles.length > 0) return articles
    }

    // 2. Fallback: match any /news/ links in raw HTML
    const matches = [...html.matchAll(/["'](\/news\/(?:news|press-releases|feature)\/[a-z0-9-]+)["']/gi)]
    const paths = [...new Set(matches.map((m) => m[1]))].slice(0, 4)
    return paths.map((p, idx) => ({
      id: `WA-link-${idx}`,
      title: clean(p.split('/').pop()!.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())),
      source: 'World Athletics' as const,
      date: 'World Athletics',
      url: `https://worldathletics.org${p}`,
      excerpt: 'Official news story from World Athletics.',
      imageUrl: '/logos/world-athletics.jpg',
    }))
  } catch { return [] }
}

async function fetchWpSource(baseUrl: string, searchQuery: string, limit: number, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const query = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
    const endpoint = `${baseUrl}/wp-json/wp/v2/posts?per_page=${limit}&_embed${query}`
    const res = await fetch(endpoint, { headers: BROWSER_HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const posts = await res.json()
    if (!Array.isArray(posts)) return []
    return posts.map((p: any, i: number) => ({
      id: `${source}-${baseUrl}-${p.id || i}`,
      title: clean(p.title?.rendered || `${source} News`),
      source,
      date: fmtDate(p.date),
      url: p.link || baseUrl,
      excerpt: clean(p.excerpt?.rendered || '').slice(0, 120) + '...',
      imageUrl: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || p.content?.rendered?.match(/<img[^>]+src="([^"]+)"/i)?.[1] || fallbackImg,
    }))
  } catch { return [] }
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [waOfficial, waGlobal, asa, wpa] = await Promise.all([
    fetchOfficialWorldAthletics(),
    fetchWpSource('https://trackalerts.com', 'World Athletics', 3, 'World Athletics', '/logos/world-athletics.jpg'),
    fetchWpSource('https://modernathlete.co.za', 'ASA', 5, 'ASA', '/logos/asa.jpg'),
    fetchWpSource('https://wpa.org.za', '', 5, 'WPA', '/logos/wpa.jpg'),
  ])

  const waCombined = [...waOfficial, ...waGlobal]
  const waList = waCombined.length ? waCombined : [{ id: 'wa-fb', title: 'World Athletics News & Results', source: 'World Athletics' as const, date: 'Latest', url: 'https://worldathletics.org', excerpt: 'Official international track & field stories.', imageUrl: '/logos/world-athletics.jpg' }]
  const asaList = asa.length ? asa : [{ id: 'asa-fb', title: 'Athletics South Africa News', source: 'ASA' as const, date: 'Latest', url: 'https://athleticssa.org.za', excerpt: 'National championships and circulars.', imageUrl: '/logos/asa.jpg' }]
  const wpaList = wpa.length ? wpa : [{ id: 'wpa-fb', title: 'Western Province Athletics News', source: 'WPA' as const, date: 'Latest', url: 'https://wpa.org.za', excerpt: 'Cape Town track & field leagues.', imageUrl: '/logos/wpa.jpg' }]

  const mixed: NewsArticle[] = []
  const max = Math.max(waList.length, asaList.length, wpaList.length)
  for (let i = 0; i < max; i++) {
    if (waList[i]) mixed.push(waList[i])
    if (asaList[i]) mixed.push(asaList[i])
    if (wpaList[i]) mixed.push(wpaList[i])
  }
  return mixed
}
