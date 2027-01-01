export interface NewsArticle {
  id: string
  title: string
  source: 'Bellville AC' | 'WPA' | 'ASA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
  imageUrl?: string
}

const CHROME_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'application/json, application/xml, text/xml, text/html',
}

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim()

const fmtDate = (raw?: string) => {
  if (!raw) return 'Latest'
  const d = new Date(raw)
  return isNaN(d.getTime()) ? 'Latest' : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function fetchWpSource(baseUrl: string, searchQuery: string, limit: number, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
  try {
    const query = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
    const endpoint = `${baseUrl}/wp-json/wp/v2/posts?per_page=${limit}&_embed${query}`
    const res = await fetch(endpoint, { headers: CHROME_HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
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

async function fetchOfficialWaFromGoogleRss(): Promise<NewsArticle[]> {
  try {
    const base = ['https://news.google', 'com/rss/search?q='].join('.')
    const res = await fetch(`${base}${encodeURIComponent('site:worldathletics.org')}&hl=en&gl=US&ceid=US:en`, {
      headers: CHROME_HEADERS,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return []
    const xml = await res.text()
    const items = (xml.match(/<item[\s\S]*?<\/item>/gi) || []).slice(0, 3)
    return items.map((item, idx) => {
      const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
      const title = clean(get('title')).replace(/\s+-\s+World Athletics.*$/i, '')
      return {
        id: `WA-official-${idx}`,
        title: title || 'World Athletics Official Update',
        source: 'World Athletics' as const,
        date: fmtDate(clean(get('pubDate'))),
        url: clean(get('link')) || 'https://worldathletics.org',
        excerpt: 'Official news story published on worldathletics.org.',
        imageUrl: '/logos/world-athletics.jpg',
      }
    })
  } catch { return [] }
}

export async function getMixedAthleticsNews(clubRows: any[] = []): Promise<NewsArticle[]> {
  const [waOfficial, waPhotos, asa, wpa] = await Promise.all([
    fetchOfficialWaFromGoogleRss(),
    fetchWpSource('https://trackalerts.com', 'World Athletics', 4, 'World Athletics', '/logos/world-athletics.jpg'),
    fetchWpSource('https://modernathlete.co.za', 'ASA', 5, 'ASA', '/logos/asa.jpg'),
    fetchWpSource('https://wpa.org.za', '', 5, 'WPA', '/logos/wpa.jpg'),
  ])

  const waCombined: NewsArticle[] = []
  const maxWa = Math.max(waPhotos.length, waOfficial.length)
  for (let i = 0; i < maxWa; i++) {
    if (waPhotos[i]) waCombined.push(waPhotos[i])
    if (waOfficial[i]) waCombined.push(waOfficial[i])
  }

  const waList = waCombined.length ? waCombined : [{ id: 'wa-fb', title: 'World Athletics News & Results', source: 'World Athletics' as const, date: 'Latest', url: 'https://worldathletics.org', excerpt: 'Official international track & field stories.', imageUrl: '/logos/world-athletics.jpg' }]
  const asaList = asa.length ? asa : [{ id: 'asa-fb', title: 'Athletics South Africa News', source: 'ASA' as const, date: 'Latest', url: 'https://athleticssa.org.za', excerpt: 'National championships and circulars.', imageUrl: '/logos/asa.jpg' }]
  const wpaList = wpa.length ? wpa : [{ id: 'wpa-fb', title: 'Western Province Athletics News', source: 'WPA' as const, date: 'Latest', url: 'https://wpa.org.za', excerpt: 'Cape Town track & field leagues.', imageUrl: '/logos/wpa.jpg' }]

  const clubArticles: NewsArticle[] = (clubRows || []).map((c) => ({
    id: `club-${c.id}`,
    title: c.title,
    source: "Bellville AC" as const,
    date: fmtDate(c.created_at),
    url: `/news/${c.id}`,
    excerpt: c.summary,
    imageUrl: c.image_url || "/gallery/slide-1.png",
  }))

  const mixed: NewsArticle[] = [...clubArticles]
  const max = Math.max(waList.length, asaList.length, wpaList.length)
  for (let i = 0; i < max; i++) {
    if (waList[i]) mixed.push(waList[i])
    if (asaList[i]) mixed.push(asaList[i])
    if (wpaList[i]) mixed.push(wpaList[i])
  }
  return mixed
}
