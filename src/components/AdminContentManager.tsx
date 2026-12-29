'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react'

export default function AdminContentManager() {
  const supabase = createClient()
  const [section, setSection] = useState<'coaches' | 'disciplines' | 'events'>('coaches')
  const [coaches, setCoaches] = useState<any[]>([])
  const [disciplines, setDisciplines] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [msg, setMsg] = useState<string | null>(null)

  const [coachName, setCoachName] = useState('')
  const [coachSpec, setCoachSpec] = useState('')
  const [coachBio, setCoachBio] = useState('')
  const [discName, setDiscName] = useState('')
  const [discDays, setDiscDays] = useState('Mon - Thu, 16:00 - 19:00')
  const [discDesc, setDiscDesc] = useState('')
  const [evTitle, setEvTitle] = useState('')
  const [evDate, setEvDate] = useState('')
  const [evVenue, setEvVenue] = useState('Bellville Athletics Stadium')
  const [evBody, setEvBody] = useState('WPA')

  const [editingDiscId, setEditingDiscId] = useState<string | null>(null)
  const [editDiscName, setEditDiscName] = useState('')
  const [editDiscDays, setEditDiscDays] = useState('')
  const [editDiscDesc, setEditDiscDesc] = useState('')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [{ data: c }, { data: d }, { data: e }] = await Promise.all([
      supabase.from('coaches').select('*').order('full_name'),
      supabase.from('disciplines').select('*').order('name'),
      supabase.from('events').select('*').order('event_date'),
    ])
    setCoaches(c || []); setDisciplines(d || []); setEvents(e || [])
  }

  async function addCoach(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('coaches').insert({ full_name: coachName, specialty: coachSpec, bio: coachBio, active: true })
    setCoachName(''); setCoachSpec(''); setCoachBio(''); setMsg('Coach added!'); loadAll()
  }

  async function addDiscipline(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('disciplines').insert({ name: discName, training_days: discDays, description: discDesc, active: true })
    setDiscName(''); setDiscDesc(''); setMsg('Discipline added!'); loadAll()
  }

  function startEditDiscipline(d: any) {
    setEditingDiscId(d.id)
    setEditDiscName(d.name)
    setEditDiscDays(d.training_days || '')
    setEditDiscDesc(d.description || '')
  }

  async function saveEditDiscipline(id: string) {
    await supabase.from('disciplines').update({
      name: editDiscName.trim(),
      training_days: editDiscDays.trim(),
      description: editDiscDesc.trim(),
    }).eq('id', id)
    setEditingDiscId(null)
    setMsg('Discipline updated!')
    loadAll()
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('events').insert({ title: evTitle, event_date: evDate, venue: evVenue, governing_body: evBody })
    setEvTitle(''); setEvDate(''); setMsg('Event added!'); loadAll()
  }

  async function removeItem(table: 'coaches' | 'disciplines' | 'events', id: string) {
    await supabase.from(table).delete().eq('id', id)
    setMsg('Item removed.'); loadAll()
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(['coaches', 'disciplines', 'events'] as const).map((s) => (
          <button key={s} onClick={() => setSection(s)} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase ${section === s ? 'bg-amber-500 text-slate-950' : 'bg-white border'}`}>
            {s} ({s === 'coaches' ? coaches.length : s === 'disciplines' ? disciplines.length : events.length})
          </button>
        ))}
      </div>
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs">{msg}</div>}

      {section === 'coaches' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={addCoach} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Coach</h3>
            <input required placeholder="Full Name" value={coachName} onChange={(e) => setCoachName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Specialty (e.g. Sprints & Hurdles)" value={coachSpec} onChange={(e) => setCoachSpec(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea placeholder="Short Bio (Optional)" value={coachBio} onChange={(e) => setCoachBio(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" rows={2} />
            <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Coach</button>
          </form>
          <div className="md:col-span-2 space-y-2.5">
            {coaches.map((c) => (
              <div key={c.id} className="bg-white border rounded-xl p-4 flex justify-between items-center">
                <div><p className="font-bold text-sm">{c.full_name} <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded ml-1">{c.specialty}</span></p><p className="text-xs text-slate-500 mt-0.5">{c.bio}</p></div>
                <button onClick={() => removeItem('coaches', c.id)} className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'disciplines' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={addDiscipline} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Discipline</h3>
            <input required placeholder="Discipline Name" value={discName} onChange={(e) => setDiscName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Training Days & Times" value={discDays} onChange={(e) => setDiscDays(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea required placeholder="Description" value={discDesc} onChange={(e) => setDiscDesc(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" rows={2} />
            <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Discipline</button>
          </form>
          <div className="md:col-span-2 space-y-2.5">
            {disciplines.map((d) => (
              <div key={d.id} className="bg-white border rounded-xl p-4">
                {editingDiscId === d.id ? (
                  <div className="space-y-2.5">
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input value={editDiscName} onChange={(e) => setEditDiscName(e.target.value)} className="px-3 py-1.5 border rounded-lg text-sm font-semibold" />
                      <input value={editDiscDays} onChange={(e) => setEditDiscDays(e.target.value)} className="px-3 py-1.5 border rounded-lg text-sm" />
                    </div>
                    <textarea value={editDiscDesc} onChange={(e) => setEditDiscDesc(e.target.value)} rows={2} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                    <div className="flex gap-2">
                      <button onClick={() => saveEditDiscipline(d.id)} className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Save</button>
                      <button onClick={() => setEditingDiscId(null)} className="bg-slate-200 text-slate-800 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center gap-3">
                    <div><p className="font-bold text-sm">{d.name} <span className="text-xs text-slate-500">({d.training_days})</span></p><p className="text-xs text-slate-600 mt-0.5">{d.description}</p></div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => startEditDiscipline(d)} title="Edit" className="text-slate-600 hover:text-slate-900 p-1.5"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => removeItem('disciplines', d.id)} title="Delete" className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'events' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={addEvent} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Upcoming Event</h3>
            <input required placeholder="Event Title" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input type="date" required value={evDate} onChange={(e) => setEvDate(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Venue" value={evVenue} onChange={(e) => setEvVenue(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <select value={evBody} onChange={(e) => setEvBody(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option value="WPA">WPA</option><option value="ASA">ASA</option><option value="Club">Bellville Club</option></select>
            <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Publish Event</button>
          </form>
          <div className="md:col-span-2 space-y-2.5">
            {events.map((ev) => (
              <div key={ev.id} className="bg-white border rounded-xl p-4 flex justify-between items-center">
                <div><p className="font-bold text-sm">{ev.title} <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded ml-1">{ev.governing_body}</span></p><p className="text-xs text-slate-500">{ev.event_date} • {ev.venue}</p></div>
                <button onClick={() => removeItem('events', ev.id)} className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
