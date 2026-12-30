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
  'Accept': 'application/json, text/html',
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
    const waBase = ['https://worldathletics', 'org/news'].join('.')
    const res = await fetch(waBase, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const html = await res.text()
    const matches = [...html.matchAll(/href="(\/news\/(?:news|press-releases|feature)\/[^"#?]+)"/gi)]
    const paths = [...new Set(matches.map((m) => m[1]))].slice(0, 4)
    const items = await Promise.all(
      paths.map(async (path, idx) => {
        const url = `https://worldathletics.org${path}`
        const pRes = await fetch(url, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(4500) })
        if (!pRes.ok) return null
        const pHtml = await pRes.text()
        const title = clean(
          pHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
          pHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || ''
        ).replace(/\s*\|\s*World Athletics.*$/i, '')
        const desc = clean(pHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '')
        const og = pHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
        if (!title) return null
        return {
          id: `WA-official-${idx}`,
          title,
          source: 'World Athletics' as const,
          date: 'World Athletics',
          url,
          excerpt: desc ? desc.slice(0, 120) + '...' : 'Official news from World Athletics.',
          imageUrl: og ? (og.startsWith('http') ? og : `https://worldathletics.org${og}`) : '/logos/world-athletics.jpg',
        }
      })
    )
    return items.filter(Boolean) as NewsArticle[]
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
