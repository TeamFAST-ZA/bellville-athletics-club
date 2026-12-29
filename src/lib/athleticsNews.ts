export interface NewsArticle {
  id: string
  title: string
  source: 'WPA' | 'ASA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
  imageUrl?: string
}

const stripHtml = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8211;/g, '–').replace(/&nbsp;/g, ' ').trim()

async function fetchWpPosts(baseUrl: string, source: 'WPA' | 'ASA'): Promise<NewsArticle[]> {
  try {
    const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts?per_page=4&_embed`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const posts = await res.json()
    if (!Array.isArray(posts)) return []
    return posts.map((p: any, idx: number) => {
      const media = p._embedded?.['wp:featuredmedia']?.[0]?.source_url
      const contentImg = p.content?.rendered?.match(/<img[^>]+src="([^"]+)"/i)?.[1]
      return {
        id: `${source}-${p.id || idx}`,
        title: stripHtml(p.title?.rendered || `${source} News Update`),
        source,
        date: p.date ? new Date(p.date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Latest',
        url: p.link || baseUrl,
        excerpt: stripHtml(p.excerpt?.rendered || '').slice(0, 120) + '...',
        imageUrl: media || contentImg || undefined,
      }
    })
  } catch { return [] }
}

async function fetchWorldAthletics(): Promise<NewsArticle[]> {
  try {
    const res = await fetch('https://worldathletics.org', { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const xml = await res.text()
    const items = xml.match(/<item[\s\S]*?<\/item>/gi) || []
    return items.slice(0, 4).map((item, idx) => {
      const get = (t: string) => item.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`, 'i'))?.[1] || ''
      const img = item.match(/url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] || item.match(/<img[^>]+src="([^"]+)"/i)?.[1]
      const rawDate = stripHtml(get('pubDate'))
      return {
        id: `WA-${idx}`,
        title: stripHtml(get('title') || 'World Athletics Update'),
        source: 'World Athletics',
        date: rawDate ? new Date(rawDate).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Latest',
        url: stripHtml(get('link')) || 'https://worldathletics.org',
        excerpt: stripHtml(get('description')).slice(0, 120) + '...',
        imageUrl: img || undefined,
      }
    })
  } catch { return [] }
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  const [wpa, asa, wa] = await Promise.all([
    fetchWpPosts('https://wpa.org.za', 'WPA'),
    fetchWpPosts('https://athleticssa.org.za', 'ASA'),
    fetchWorldAthletics(),
  ])

  const wpaList = wpa.length ? wpa : [{ id: 'wpa-fb', title: 'WPA Track & Field League & Provincial Championships', source: 'WPA' as const, date: '2027 Season', url: 'https://wpa.org.za', excerpt: 'Latest Western Province Athletics circulars, league fixtures, and provincial team announcements.', imageUrl: '/logos/wpa.jpg' }]
  const asaList = asa.length ? asa : [{ id: 'asa-fb', title: 'Athletics South Africa National Championships & Team News', source: 'ASA' as const, date: '2027 Season', url: 'https://athleticssa.org.za', excerpt: 'Official ASA national track & field updates, selection standards, and federation circulars.', imageUrl: '/logos/asa.jpg' }]
  const waList = wa.length ? wa : [{ id: 'wa-fb', title: 'World Athletics Global Track & Field Highlights & Rankings', source: 'World Athletics' as const, date: 'Latest', url: 'https://worldathletics.org', excerpt: 'International competition reports, world record ratifications, and global athlete rankings.', imageUrl: '/logos/world-athletics.jpg' }]

  const mixed: NewsArticle[] = []
  const max = Math.max(wpaList.length, asaList.length, waList.length)
  for (let i = 0; i < max; i++) {
    if (wpaList[i]) mixed.push(wpaList[i])
    if (asaList[i]) mixed.push(asaList[i])
    if (waList[i]) mixed.push(waList[i])
  }
  return mixed
}
