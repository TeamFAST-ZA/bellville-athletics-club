export interface NewsArticle {
  id: string
  title: string
  source: 'WPA' | 'ASA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
  imageUrl?: string
}

const clean = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').trim()

async function fetchOgImage(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (!res.ok) return undefined
    const html = await res.text()
    const og =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
    if (!og) return undefined
    return og.startsWith('http') ? og : new URL(og, url).toString()
  } catch { return undefined }
}

async function fetchWpPosts(baseUrl: string, source: 'WPA' | 'ASA'): Promise<NewsArticle[]> {
  try {
    const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts?per_page=6&_embed`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const posts = await res.json()
    if (!Array.isArray(posts)) return []
    return Promise.all(
      posts.map(async (p: any, idx: number) => {
        const link = p.link || baseUrl
        let img = p._embedded?.['wp:featuredmedia']?.[0]?.source_url || p.content?.rendered?.match(/<img[^>]+src="([^"]+)"/i)?.[1]
        if (!img && link !== baseUrl) img = await fetchOgImage(link)
        return {
          id: `${source}-${p.id || idx}`,
          title: clean(p.title?.rendered || `${source} News`),
          source,
          date: p.date ? new Date(p.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Latest',
          url: link,
          excerpt: clean(p.excerpt?.rendered || '').slice(0, 120) + '...',
          imageUrl: img || undefined,
        }
      })
    )
  } catch { return [] }
}

async function fetchWorldAthletics(): Promise<NewsArticle[]> {
  try {
    const res = await fetch('https://worldathletics.org', { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const html = await res.text()
    const matches = [...html.matchAll(/href="(\/news\/(?:news|press-releases|feature)\/[^"]+)"/gi)]
    const uniquePaths = [...new Set(matches.map((m) => m[1]))].slice(0, 6)
    const articles = await Promise.all(
      uniquePaths.map(async (path, idx) => {
        const url = `https://worldathletics.org${path}`
        const pageRes = await fetch(url, { next: { revalidate: 3600 } })
        if (!pageRes.ok) return null
        const pageHtml = await pageRes.text()
        const title = clean(
          pageHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
          pageHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || ''
        )
        const desc = clean(pageHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '')
        const og = pageHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]
        if (!title) return null
        return {
          id: `WA-${idx}`,
          title: title.replace(/\s*\|\s*World Athletics.*$/i, ''),
          source: 'World Athletics' as const,
          date: 'World Athletics',
          url,
          excerpt: desc ? desc.slice(0, 120) + '...' : 'Latest international track & field coverage from World Athletics.',
          imageUrl: og ? (og.startsWith('http') ? og : `https://worldathletics.org${og}`) : undefined,
        }
      })
    )
    return articles.filter(Boolean) as NewsArticle[]
  } catch { return [] }
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wa, asa, wpa] = await Promise.all([
    fetchWorldAthletics(),
    fetchWpPosts('https://athleticssa.org.za', 'ASA'),
    fetchWpPosts('https://wpa.org.za', 'WPA'),
  ])

  const mixed: NewsArticle[] = []
  const max = Math.max(wa.length, asa.length, wpa.length)
  for (let i = 0; i < max; i++) {
    if (wa[i]) mixed.push(wa[i])
    if (asa[i]) mixed.push(asa[i])
    if (wpa[i]) mixed.push(wpa[i])
  }
  return mixed.length > 0 ? mixed : [
    { id: 'wa-1', title: 'World Athletics News & Competition Reports', source: 'World Athletics', date: 'Latest', url: 'https://worldathletics.org', excerpt: 'Read the latest international track & field stories.', imageUrl: '/logos/world-athletics.jpg' },
    { id: 'asa-1', title: 'Athletics South Africa Official News', source: 'ASA', date: 'Latest', url: 'https://athleticssa.org.za', excerpt: 'National championships, team selections, and circulars.', imageUrl: '/logos/asa.jpg' },
    { id: 'wpa-1', title: 'Western Province Athletics Updates', source: 'WPA', date: 'Latest', url: 'https://wpa.org.za', excerpt: 'Cape Town track & field leagues and provincial news.', imageUrl: '/logos/wpa.jpg' },
  ]
}
