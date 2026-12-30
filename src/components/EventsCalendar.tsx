'use client'
import { useState } from 'react'
import { Calendar, MapPin, ExternalLink } from 'lucide-react'
import type { FixtureEvent } from '@/lib/athleticsFixtures'

export default function EventsCalendar({ events }: { events: FixtureEvent[] }) {
  const [filter, setFilter] = useState<'ALL' | 'WPA' | 'ASA' | 'World Athletics' | 'Club'>('ALL')

  const filtered = filter === 'ALL' ? events : events.filter((e) => e.governing_body === filter)

  const badgeColor = (body: FixtureEvent['governing_body']) => {
    if (body === 'World Athletics') return 'bg-orange-100 text-orange-900 border-orange-200'
    if (body === 'WPA') return 'bg-sky-100 text-sky-900 border-sky-200'
    if (body === 'ASA') return 'bg-emerald-100 text-emerald-900 border-emerald-200'
    return 'bg-slate-200 text-slate-900 border-slate-300'
  }

  const cardGlow = (body: FixtureEvent['governing_body']) => {
    if (body === 'World Athletics') return 'border-orange-300 shadow-[0_0_16px_rgba(249,115,22,0.22)] hover:border-orange-400'
    if (body === 'WPA') return 'border-sky-300 shadow-[0_0_16px_rgba(14,165,233,0.22)] hover:border-sky-400'
    if (body === 'ASA') return 'border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.22)] hover:border-emerald-400'
    return 'border-slate-300 shadow-sm hover:border-slate-400'
  }

  return (
    <section id="events" className="py-16 px-4 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
            <Calendar className="w-6 h-6 text-amber-500" /> Upcoming Athletics Calendar
          </h2>
          <p className="text-sm text-slate-600 mt-1">Auto-synced WPA, ASA, World Athletics &amp; Bellville Club meetings.</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'WPA', 'ASA', 'World Athletics', 'Club'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filter === tab ? 'bg-slate-950 text-amber-400' : 'bg-white border text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((ev) => (
          <div key={ev.id} className={`bg-white p-5 rounded-2xl border flex items-start justify-between gap-4 transition ${cardGlow(ev.governing_body)}`}>
            <div className="flex items-start gap-4">
              <div className={`px-3 py-2 rounded-xl border text-center shrink-0 min-w-[84px] ${badgeColor(ev.governing_body)}`}>
                <span className="text-xs font-extrabold block">{ev.event_date}</span>
                <span className="text-[10px] font-bold uppercase tracking-wide">{ev.governing_body}</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 leading-snug">{ev.title}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {ev.venue}
                </p>
                {ev.description && <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{ev.description}</p>}
              </div>
            </div>
            {ev.url && (
              <a href={ev.url} target="_blank" rel="noopener noreferrer" title="View Meeting Details" className="text-slate-400 hover:text-amber-600 shrink-0 p-1">
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
