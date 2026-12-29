export interface NewsArticle {
  id: string
  title: string
  source: 'WPA' | 'World Athletics'
  date: string
  url: string
  excerpt: string
}

function parseRssItems(xml: string, source: 'WPA' | 'World Athletics'): NewsArticle[] {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) || []
  return items.slice(0, 5).map((item, idx) => {
    const getTag = (tag: string) => {
      const m = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'))
      return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<[^>]+>/g, '').trim() : ''
    }
    const rawDate = getTag('pubDate')
    const formattedDate = rawDate
      ? new Date(rawDate).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Latest'
    return {
      id: `${source}-${idx}-${Date.now()}`,
      title: getTag('title') || 'Athletics News Update',
      source,
      date: formattedDate,
      url: getTag('link') || (source === 'WPA' ? 'https://wpa.org.za' : 'https://worldathletics.org'),
      excerpt: getTag('description').slice(0, 130) + (getTag('description').length > 130 ? '...' : ''),
    }
  })
}

export async function getMixedAthleticsNews(): Promise<NewsArticle[]> {
  let wpaArticles: NewsArticle[] = []
  let waArticles: NewsArticle[] = []

  try {
    const wpaRes = await fetch('https://wpa.org.za', { next: { revalidate: 3600 } })
    if (wpaRes.ok) wpaArticles = parseRssItems(await wpaRes.text(), 'WPA')
  } catch {}

  try {
    const waRes = await fetch('https://worldathletics.org', { next: { revalidate: 3600 } })
    if (waRes.ok) waArticles = parseRssItems(await waRes.text(), 'World Athletics')
  } catch {}

  if (wpaArticles.length === 0) {
    wpaArticles = [
      { id: 'wpa-1', title: 'WPA Track & Field League & Provincial Championships Updates', source: 'WPA', date: '2027 Season', url: 'https://wpa.org.za', excerpt: 'Latest Western Province Athletics circulars, league fixtures, and provincial selection criteria.' },
      { id: 'wpa-2', title: 'WPA Permanent Licence Registration & Junior Age Verification', source: 'WPA', date: '2027 Season', url: 'https://wpa.org.za', excerpt: 'Official guidelines for 2027 ASA/WPA permanent licences across Cape Town clubs.' },
    ]
  }

  if (waArticles.length === 0) {
    waArticles = [
      { id: 'wa-1', title: 'World Athletics Global Track & Field Highlights & Rankings', source: 'World Athletics', date: 'Latest', url: 'https://worldathletics.org', excerpt: 'International competition reports, world record ratifications, and global athlete rankings.' },
      { id: 'wa-2', title: 'World Athletics U20 & Senior Championship Qualifying Standards', source: 'World Athletics', date: 'Latest', url: 'https://worldathletics.org', excerpt: 'Official entry standards and qualification windows for upcoming global championships.' },
    ]
  }

  const mixed: NewsArticle[] = []
  const max = Math.max(wpaArticles.length, waArticles.length)
  for (let i = 0; i < max; i++) {
    if (wpaArticles[i]) mixed.push(wpaArticles[i])
    if (waArticles[i]) mixed.push(waArticles[i])
  }
  return mixed
}
