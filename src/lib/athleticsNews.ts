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
  'User-Agent': 'Mozilla/5.0 (compatible; BellvilleAthleticsBot/1.0; +https://bellvilleathleticsclub.co.za)',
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
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) })
    if (!res.ok) return undefined
    const html = await res.text()
    const og =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
    return og ? (og.startsWith('http') ? og : new URL(og, url).toString()) : undefined
  } catch { return undefined }
}

function parseRss(xml: string, source: NewsArticle['source'], fallbackImg: string): NewsArticle[] {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || []
  return items.slice(0, 5).map((item, idx) => {
    const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
    const img = item.match(/url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] || item.match(/<img[^>]+src="([^"]+)"/i)?.[1]
    return {
      id: `${source}-rss-${idx}`,
      title: clean(get('title') || `${source} News Update`),
      source,
      date: fmtDate(clean(get('pubDate'))),
      url: clean(get('link')),
      excerpt: clean(get('description')).slice(0, 120) + '...',
      imageUrl: img || fallbackImg,
    }
  })
}

async function fetchFederationFeed(domains: string[], source: 'WPA' | 'ASA', fallbackImg: string): Promise<NewsArticle[]> {
  for (const domain of domains) {
    try {
      const res = await fetch(`${domain}/wp-json/wp/v2/posts?per_page=5&_embed`, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
      if (res.ok) {
        const posts = await res.json()
        if (Array.isArray(posts) && posts.length > 0) {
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
        }
      }
    } catch {}
    try {
      const rssRes = await fetch(`${domain}/feed/`, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
      if (rssRes.ok) {
        const parsed = parseRss(await rssRes.text(), source, fallbackImg)
        if (parsed.length > 0) return parsed
      }
    } catch {}
  }
  try {
    const q = encodeURIComponent(source === 'WPA' ? 'site:wpa.org.za OR "Western Province Athletics"' : 'site:athleticssa.org.za OR "Athletics South Africa"')
    const gRes = await fetch(`https://google.com{q}&hl=en-ZA&gl=ZA&ceid=ZA:en`, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (gRes.ok) {
      const parsed = parseRss(await gRes.text(), source, fallbackImg)
      if (parsed.length > 0) return parsed
    }
  } catch {}
  return []
}

async function fetchWorldAthletics(): Promise<NewsArticle[]> {
  try {
    const res = await fetch('https://worldathletics.org', { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (res.ok) {
      const html = await res.text()
      const paths = [...new Set([...html.matchAll(/href="(\/news\/(?:news|press-releases|feature)\/[^"]+)"/gi)].map((m) => m[1]))].slice(0, 5)
      const items = await Promise.all(paths.map(async (path, idx) => {
        const url = `https://worldathletics.org${path}`
        const pRes = await fetch(url, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) })
        if (!pRes.ok) return null
        const pHtml = await pRes.text()
        const title = clean(pHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] || '').replace(/\s*\|\s*World Athletics.*$/i, '')
        const desc = clean(pHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '')
        const og = pHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
        if (!title) return null
        return {
          id: `WA-${idx}`,
          title,
          source: 'World Athletics' as const,
          date: 'World Athletics',
          url,
          excerpt: desc ? desc.slice(0, 120) + '...' : 'Latest international track & field coverage.',
          imageUrl: og ? (og.startsWith('http') ? og : `https://worldathletics.org${og}`) : '/logos/world-athletics.jpg',
        }
      }))
      const valid = items.filter(Boolean) as NewsArticle[]
      if (valid.length > 0) return valid
    }
  } catch {}
  try {
    const gRes = await fetch('https://google.com', { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (gRes.ok) return parseRss(await gRes.text(), 'World Athletics', '/logos/world-athletics.jpg')
  } catch {}
  return []
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wa, asa, wpa] = await Promise.all([
    fetchWorldAthletics(),
    fetchFederationFeed(['https://athleticssa.org.za', 'https://athleticssa.org.za'], 'ASA', '/logos/asa.jpg'),
    fetchFederationFeed(['https://wpa.org.za', 'https://wpa.org.za'], 'WPA', '/logos/wpa.jpg'),
  ])

  const waList = wa.length ? wa : [{ id: 'wa-fb', title: 'World Athletics News & Competition Reports', source: 'World Athletics' as const, date: 'Latest', url: 'https://worldathletics.org', excerpt: 'International track & field stories, world records, and results.', imageUrl: '/logos/world-athletics.jpg' }]
  const asaList = asa.length ? asa : [{ id: 'asa-fb', title: 'Athletics South Africa Official News & Circulars', source: 'ASA' as const, date: 'Latest', url: 'https://athleticssa.org.za', excerpt: 'National championships, team selections, and circulars.', imageUrl: '/logos/asa.jpg' }]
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
