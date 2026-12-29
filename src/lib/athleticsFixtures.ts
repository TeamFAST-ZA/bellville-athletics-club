export interface FixtureEvent {
  id: string
  title: string
  event_date: string
  venue: string
  governing_body: 'WPA' | 'ASA' | 'World Athletics' | 'Club'
  url?: string
  description?: string
}

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#8211;/g, '–').replace(/&#8217;/g, "'").trim()

async function fetchWpEvents(baseUrl: string, body: 'WPA' | 'ASA'): Promise<FixtureEvent[]> {
  try {
    const res = await fetch(`${baseUrl}/wp-json/tribe/events/v1/events?per_page=8`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const data = await res.json()
    if (!Array.isArray(data?.events)) return []
    return data.events.map((ev: any) => ({
      id: `${body}-${ev.id}`,
      title: strip(ev.title || `${body} Track & Field Meeting`),
      event_date: (ev.start_date || '').split(' ')[0] || '2027-01-01',
      venue: strip(ev.venue?.venue || (body === 'WPA' ? 'Green Point Athletics Stadium, Cape Town' : 'South Africa')),
      governing_body: body,
      url: ev.url || baseUrl,
      description: strip(ev.description || '').slice(0, 110),
    }))
  } catch { return [] }
}

async function fetchWorldAthleticsCalendar(): Promise<FixtureEvent[]> {
  try {
    const res = await fetch('https://worldathletics.org', { next: { revalidate: 3600 } })
    if (!res.ok) return []
    const html = await res.text()
    const matches = [...html.matchAll(/href="(\/competitions\/[^"]+)"[^>]*>([^<]{6,80})</gi)]
    const seen = new Set<string>()
    const list: FixtureEvent[] = []
    for (const m of matches) {
      const title = strip(m[2])
      if (seen.has(title) || /calendar|results|records/i.test(title)) continue
      seen.add(title)
      list.push({
        id: `WA-COMP-${list.length}`,
        title,
        event_date: '2027 Season',
        venue: 'International / World Athletics',
        governing_body: 'World Athletics',
        url: `https://worldathletics.org${m[1]}`,
      })
      if (list.length >= 6) break
    }
    return list
  } catch { return [] }
}

export async function getCombinedFixtures(dbEvents: any[]): Promise<FixtureEvent[]> {
  const [wpa, asa, wa] = await Promise.all([
    fetchWpEvents('https://wpa.org.za', 'WPA'),
    fetchWpEvents('https://athleticssa.org.za', 'ASA'),
    fetchWorldAthleticsCalendar(),
  ])

  const local: FixtureEvent[] = (dbEvents || []).map((e) => ({
    id: e.id,
    title: e.title,
    event_date: e.event_date,
    venue: e.venue || 'Green Point Athletics Stadium, Cape Town',
    governing_body: (e.governing_body as any) || 'Club',
    description: e.description || undefined,
  }))

  const fallbacks: FixtureEvent[] = [
    ...(wpa.length === 0 ? [
      { id: 'wpa-1', title: 'WPA Track & Field League Series', event_date: '2027-01-23', venue: 'Green Point Athletics Stadium, Cape Town', governing_body: 'WPA' as const, url: 'https://wpa.org.za' },
      { id: 'wpa-2', title: 'WPA Junior & Senior Track & Field Championships', event_date: '2027-03-06', venue: 'Green Point Athletics Stadium, Cape Town', governing_body: 'WPA' as const, url: 'https://wpa.org.za' },
    ] : []),
    ...(asa.length === 0 ? [
      { id: 'asa-1', title: 'ASA Junior (U16, U18, U20) Track & Field Championships', event_date: '2027-03-25', venue: 'South Africa (ASA)', governing_body: 'ASA' as const, url: 'https://athleticssa.org.za' },
      { id: 'asa-2', title: 'ASA Senior Track & Field & Combined Events Championships', event_date: '2027-04-15', venue: 'South Africa (ASA)', governing_body: 'ASA' as const, url: 'https://athleticssa.org.za' },
    ] : []),
    ...(wa.length === 0 ? [
      { id: 'wa-1', title: 'World Athletics Diamond League & Continental Tour', event_date: '2027 Season', venue: 'Global Venues', governing_body: 'World Athletics' as const, url: 'https://worldathletics.org' },
      { id: 'wa-2', title: 'World Athletics Championships', event_date: '2027-09-11', venue: 'Beijing, China', governing_body: 'World Athletics' as const, url: 'https://worldathletics.org' },
    ] : []),
  ]

  return [...local, ...wpa, ...asa, ...wa, ...fallbacks].sort((a, b) => a.event_date.localeCompare(b.event_date))
}
