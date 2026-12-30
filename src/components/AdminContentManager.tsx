'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Trash2, Pencil, Check, X, UserCheck } from 'lucide-react'

export default function AdminContentManager() {
  const supabase = createClient()
  const [section, setSection] = useState<'coaches' | 'disciplines' | 'events' | 'reps'>('coaches')
  const [coaches, setCoaches] = useState<any[]>([])
  const [disciplines, setDisciplines] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [reps, setReps] = useState<any[]>([])
  const [repName, setRepName] = useState("")
  const [repEvent, setRepEvent] = useState("")
  const [repYears, setRepYears] = useState("")
  const [repRecent, setRepRecent] = useState(true)
  const [msg, setMsg] = useState<string | null>(null)

  const [coachName, setCoachName] = useState('')
  const [coachSpec, setCoachSpec] = useState('')
  const [coachBio, setCoachBio] = useState('')
  const [coachPhone, setCoachPhone] = useState('')
  const [coachEmail, setCoachEmail] = useState('')

  const [editingCoachId, setEditingCoachId] = useState<string | null>(null)
  const [editCoachName, setEditCoachName] = useState('')
  const [editCoachSpec, setEditCoachSpec] = useState('')
  const [editCoachBio, setEditCoachBio] = useState('')
  const [editCoachPhone, setEditCoachPhone] = useState('')
  const [editCoachEmail, setEditCoachEmail] = useState('')

  const [discName, setDiscName] = useState('')
  const [discDays, setDiscDays] = useState('Mon - Thu, 16:00 - 19:00')
  const [discDesc, setDiscDesc] = useState('')
  const [editingDiscId, setEditingDiscId] = useState<string | null>(null)
  const [editDiscName, setEditDiscName] = useState('')
  const [editDiscDays, setEditDiscDays] = useState('')
  const [editDiscDesc, setEditDiscDesc] = useState('')

  const [evTitle, setEvTitle] = useState('')
  const [evDate, setEvDate] = useState('')
  const [evVenue, setEvVenue] = useState('Green Point Athletics Stadium, Cape Town')
  const [evBody, setEvBody] = useState('WPA')

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [{ data: c }, { data: d }, { data: e }, { data: r }] = await Promise.all([
      supabase.from("coaches").select("*").order("full_name"),
      supabase.from("disciplines").select("*").order("name"),
      supabase.from("events").select("*").order("event_date"),
      supabase.from("international_athletes").select("*").order("is_recent", { ascending: false }).order("full_name"),
    ])
    setCoaches(c || []); setDisciplines(d || []); setEvents(e || []); setReps(r || [])
  }

  async function addCoach(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('coaches').insert({
      full_name: coachName.trim(), specialty: coachSpec.trim(), bio: coachBio.trim(),
      phone: coachPhone.trim() || null, email: coachEmail.trim() || null, active: true,
    })
    setCoachName(''); setCoachSpec(''); setCoachBio(''); setCoachPhone(''); setCoachEmail('')
    setMsg('Coach added!'); loadAll()
  }

  function startEditCoach(c: any) {
    setEditingCoachId(c.id); setEditCoachName(c.full_name); setEditCoachSpec(c.specialty)
    setEditCoachBio(c.bio || ''); setEditCoachPhone(c.phone || ''); setEditCoachEmail(c.email || '')
  }

  async function saveEditCoach(id: string) {
    await supabase.from('coaches').update({
      full_name: editCoachName.trim(), specialty: editCoachSpec.trim(), bio: editCoachBio.trim(),
      phone: editCoachPhone.trim() || null, email: editCoachEmail.trim() || null,
    }).eq('id', id)
    setEditingCoachId(null); setMsg('Coach updated!'); loadAll()
  }

  async function addDiscipline(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('disciplines').insert({ name: discName, training_days: discDays, description: discDesc, active: true })
    setDiscName(''); setDiscDesc(''); setMsg('Discipline added!'); loadAll()
  }

  function startEditDiscipline(d: any) {
    setEditingDiscId(d.id); setEditDiscName(d.name); setEditDiscDays(d.training_days || ''); setEditDiscDesc(d.description || '')
  }

  async function saveEditDiscipline(id: string) {
    await supabase.from('disciplines').update({ name: editDiscName.trim(), training_days: editDiscDays.trim(), description: editDiscDesc.trim() }).eq('id', id)
    setEditingDiscId(null); setMsg('Discipline updated!'); loadAll()
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from('events').insert({ title: evTitle, event_date: evDate, venue: evVenue, governing_body: evBody })
    setEvTitle(''); setEvDate(''); setMsg('Event added!'); loadAll()
  }

  async function grantCoachAccess(coachId: string, coachName: string) {
    const { data, error } = await supabase.rpc("grant_coach_access", { target_coach_id: coachId })
    if (error) { setMsg(error.message); return }
    if (data === "NO_EMAIL") setMsg("Add the coach's email address first before granting access.")
    else if (data === "NOT_REGISTERED") setMsg(`${coachName} has not created an account on the site yet. Ask them to sign up with their email first.`)
    else { setMsg(`Coach portal access granted to ${coachName}!`); loadAll() }
  }

  async function addRep(e: React.FormEvent) {
    e.preventDefault()
    await supabase.from("international_athletes").insert({
      full_name: repName.trim(), event: repEvent.trim(), championship_years: repYears.trim(), is_recent: repRecent,
    })
    setRepName(""); setRepEvent(""); setRepYears(""); setMsg("International representative added!"); loadAll()
  }

  async function removeItem(table: 'coaches' | 'disciplines' | 'events' | 'international_athletes', id: string) {
    await supabase.from(table).delete().eq('id', id)
    setMsg('Item removed.'); loadAll()
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {(['coaches', 'disciplines', 'events', 'reps'] as const).map((s) => (
          <button key={s} onClick={() => setSection(s)} className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase ${section === s ? 'bg-amber-500 text-slate-950' : 'bg-white border'}`}>
            {s === 'reps' ? `SA Reps (${reps.length})` : `${s} (${s === 'coaches' ? coaches.length : s === 'disciplines' ? disciplines.length : events.length})`}
          </button>
        ))}
      </div>
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs">{msg}</div>}

      {section === 'coaches' && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={addCoach} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add Coach</h3>
            <input required placeholder="Full Name" value={coachName} onChange={(e) => setCoachName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Specialty / Events" value={coachSpec} onChange={(e) => setCoachSpec(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input type="tel" placeholder="Mobile Number (Optional)" value={coachPhone} onChange={(e) => setCoachPhone(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input type="email" placeholder="Email Address (Optional)" value={coachEmail} onChange={(e) => setCoachEmail(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <textarea placeholder="Qualifications / Bio" value={coachBio} onChange={(e) => setCoachBio(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" rows={2} />
            <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Coach</button>
          </form>
          <div className="md:col-span-2 space-y-2.5">
            {coaches.map((c) => (
              <div key={c.id} className="bg-white border rounded-xl p-4">
                {editingCoachId === c.id ? (
                  <div className="space-y-2.5">
                    <div className="grid sm:grid-cols-2 gap-2">
                      <input value={editCoachName} onChange={(e) => setEditCoachName(e.target.value)} placeholder="Full Name" className="px-3 py-1.5 border rounded-lg text-sm font-semibold" />
                      <input value={editCoachSpec} onChange={(e) => setEditCoachSpec(e.target.value)} placeholder="Specialty" className="px-3 py-1.5 border rounded-lg text-sm" />
                      <input type="tel" value={editCoachPhone} onChange={(e) => setEditCoachPhone(e.target.value)} placeholder="Mobile Number" className="px-3 py-1.5 border rounded-lg text-sm" />
                      <input type="email" value={editCoachEmail} onChange={(e) => setEditCoachEmail(e.target.value)} placeholder="Email Address" className="px-3 py-1.5 border rounded-lg text-sm" />
                    </div>
                    <textarea value={editCoachBio} onChange={(e) => setEditCoachBio(e.target.value)} rows={2} placeholder="Qualifications / Bio" className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                    <div className="flex gap-2">
                      <button onClick={() => saveEditCoach(c.id)} className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Save</button>
                      <button onClick={() => setEditingCoachId(null)} className="bg-slate-200 text-slate-800 px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1"><X className="w-3.5 h-3.5" /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="font-bold text-sm">{c.full_name} <span className="text-xs text-amber-700 bg-amber-100 px-2 py-0.5 rounded ml-1">{c.specialty}</span></p>
                      <p className="text-xs text-slate-600 mt-0.5">{c.bio}</p>
                      {(c.phone || c.email) && <p className="text-xs text-slate-500 mt-1">{[c.phone, c.email].filter(Boolean).join(' • ')}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {c.profile_id ? (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5" /> Access Active
                        </span>
                      ) : (
                        <button onClick={() => grantCoachAccess(c.id, c.full_name)} className="text-[11px] font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5" /> Grant Coach Access
                        </button>
                      )}
                      <button onClick={() => startEditCoach(c)} title="Edit" className="text-slate-600 hover:text-slate-900 p-1.5"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => removeItem('coaches', c.id)} title="Delete" className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                )}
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

      {section === "reps" && (
        <div className="grid md:grid-cols-3 gap-6">
          <form onSubmit={addRep} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-bold text-sm">Add SA Representative</h3>
            <input required placeholder="Athlete Full Name" value={repName} onChange={(e) => setRepName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Event (e.g. 100m / High Jump)" value={repEvent} onChange={(e) => setRepEvent(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <input required placeholder="Championship / Year (e.g. World U20 2024)" value={repYears} onChange={(e) => setRepYears(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={repRecent} onChange={(e) => setRepRecent(e.target.checked)} className="accent-amber-500" />
              <span>Highlight as Recent Representative</span>
            </label>
            <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Save Representative</button>
          </form>
          <div className="md:col-span-2 space-y-2.5">
            {reps.map((r) => (
              <div key={r.id} className="bg-white border rounded-xl p-4 flex justify-between items-center gap-3">
                <div>
                  <p className="font-bold text-sm">{r.full_name} {r.is_recent && <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded ml-1">Recent</span>}</p>
                  <p className="text-xs text-slate-600">{[r.event, r.championship_years].filter(Boolean).join(" • ")}</p>
                </div>
                <button onClick={() => removeItem("international_athletes", r.id)} className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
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
