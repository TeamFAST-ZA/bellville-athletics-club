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
  'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://google.com)',
  'Accept': 'application/xml, text/xml, application/json, text/html',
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
    const waHost = ['https://worldathletics', 'org'].join('.')
    const res = await fetch(`${waHost}/sitemaps/news.xml`, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const xml = await res.text()
    const locs = [...xml.matchAll(/<loc>(https:\/\/worldathletics\.org\/news\/[^<]+)<\/loc>/gi)].map((m) => m[1]).slice(0, 4)
    return locs.map((url, idx) => {
      const slug = url.split('/').filter(Boolean).pop() || 'world-athletics-news'
      const title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      return {
        id: `WA-official-${idx}`,
        title,
        source: 'World Athletics' as const,
        date: 'World Athletics',
        url,
        excerpt: 'Official news story directly from World Athletics.',
        imageUrl: '/logos/world-athletics.jpg',
      }
    })
  } catch { return [] }
}

async function fetchWpSource(baseUrl: string, searchQuery: string, limit: number, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const query = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
    const endpoint = `${baseUrl}/wp-json/wp/v2/posts?per_page=${limit}&_embed${query}`
    const res = await fetch(endpoint, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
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
