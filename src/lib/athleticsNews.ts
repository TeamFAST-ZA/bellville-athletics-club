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
  'Accept': 'application/json',
}

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim()

const fmtDate = (raw?: string) => {
  if (!raw) return 'Latest'
  const d = new Date(raw)
  return isNaN(d.getTime()) ? 'Latest' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function fetchWpSource(baseUrl: string, searchQuery: string, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const query = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
    const endpoint = `${baseUrl}/wp-json/wp/v2/posts?per_page=5&_embed${query}`
    const res = await fetch(endpoint, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const posts = await res.json()
    if (!Array.isArray(posts)) return []
    return posts.map((p: any, i: number) => ({
      id: `${source}-${p.id || i}`,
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
  const [wpa, asa, wa] = await Promise.all([
    fetchWpSource('https://wpa.org.za', '', 'WPA', '/logos/wpa.jpg'),
    fetchWpSource('https://modernathlete.co.za', 'ASA', 'ASA', '/logos/asa.jpg'),
    fetchWpSource('https://athletics.africa', 'World Athletics', 'World Athletics', '/logos/world-athletics.jpg'),
  ])

  const waList = wa.length ? wa : [{ id: 'wa-fb', title: 'World Athletics Track & Field Coverage', source: 'World Athletics' as const, date: 'Latest', url: 'https://worldathletics.org', excerpt: 'International track & field championships, world records, and results.', imageUrl: '/logos/world-athletics.jpg' }]
  const asaList = asa.length ? asa : [{ id: 'asa-fb', title: 'Athletics South Africa News & Championships', source: 'ASA' as const, date: 'Latest', url: 'https://athleticssa.org.za', excerpt: 'National track & field championships, team selections, and circulars.', imageUrl: '/logos/asa.jpg' }]
  const wpaList = wpa.length ? wpa : [{ id: 'wpa-fb', title: 'Western Province Athletics League & News', source: 'WPA' as const, date: 'Latest', url: 'https://wpa.org.za', excerpt: 'Cape Town track & field leagues and provincial announcements.', imageUrl: '/logos/wpa.jpg' }]

  const mixed: NewsArticle[] = []
  const max = Math.max(waList.length, asaList.length, wpaList.length)
  for (let i = 0; i < max; i++) {
    if (waList[i]) mixed.push(waList[i])
    if (asaList[i]) mixed.push(asaList[i])
    if (wpaList[i]) mixed.push(wpaList[i])
  }
  return mixed
}
