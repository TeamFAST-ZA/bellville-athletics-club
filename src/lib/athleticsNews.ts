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

async function resolveOgImage(articleUrl: string): Promise<string | undefined> {
  try {
    const res = await fetch(articleUrl, { headers: HEADERS, redirect: 'follow', next: { revalidate: 3600 }, signal: AbortSignal.timeout(4500) })
    if (!res.ok) return undefined
    const html = await res.text()
    const og =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
    if (!og || /google\.com|gstatic|googleusercontent/i.test(og)) return undefined
    return og.startsWith('http') ? og : new URL(og, res.url || articleUrl).toString()
  } catch { return undefined }
}

async function fetchGoogleNewsWithPhotos(query: string, source: NewsArticle['source'], fallbackImg: string): Promise<NewsArticle[]> {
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
    return Promise.all(items.map(async (item, idx) => {
      const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
      const link = clean(get('link'))
      const title = clean(get('title')).replace(/\s+-\s+[^-]+$/, '')
      const publisher = clean(get('source'))
      const descHref = get('description').match(/href="(https?:\/\/[^"]+)"/i)?.[1]
      const photo = (descHref && !/news\.google/.test(descHref) ? await resolveOgImage(descHref) : undefined) || (await resolveOgImage(link))
      return {
        id: `${source}-gn-${idx}`,
        title: title || `${source} News Update`,
        source,
        date: fmtDate(clean(get('pubDate'))),
        url: link,
        excerpt: publisher ? `Via ${publisher} — click to read full story.` : `Latest ${source} track & field update.`,
        imageUrl: photo || fallbackImg,
      }
    }))
  } catch { return [] }
}

async function fetchWpaPosts(): Promise<NewsArticle[]> {
  try {
    const wpEndpoint = ['https://wpa.org.za', 'wp-json/wp/v2/posts?per_page=5&_embed'].join('/')
    const res = await fetch(wpEndpoint, { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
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
  return fetchGoogleNewsWithPhotos('"Western Province Athletics"', 'WPA', '/logos/wpa.jpg')
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wa, asa, wpa] = await Promise.all([
    fetchGoogleNewsWithPhotos('"World Athletics" track field', 'World Athletics', '/logos/world-athletics.jpg'),
    fetchGoogleNewsWithPhotos('"Athletics South Africa"', 'ASA', '/logos/asa.jpg'),
    fetchWpaPosts(),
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
