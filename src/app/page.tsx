import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { MapPin, Clock, Award, ArrowRight, Calendar, Users } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const [{ data: fees }, { data: disciplines }, { data: coaches }, { data: events }] = await Promise.all([
    supabase.from('fee_structures').select('*').eq('season_year', 2027).eq('is_active', true).order('wpa_licence_fee_zar'),
    supabase.from('disciplines').select('*').eq('active', true).order('name'),
    supabase.from('coaches').select('*').eq('active', true).order('full_name'),
    supabase.from('events').select('*').gte('event_date', new Date().toISOString().split('T')[0]).order('event_date').limit(6),
  ])

  return (
    <div className="min-h-screen">
      <section className="bg-slate-950 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"><Award className="w-4 h-4" /> WPA, ASA & World Athletics Affiliated</p>
            <h1 className="text-4xl font-extrabold mb-4">Bellville Athletics Club <span className="text-amber-400">Track & Field</span></h1>
            <p className="text-slate-300 mb-6">Register online for 2027 membership and your official ASA/WPA permanent licence.</p>
            <div className="flex gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 font-bold px-5 py-3 rounded-xl">Register 2027 <ArrowRight className="w-4 h-4" /></Link>
              <Link href="/login" className="bg-slate-800 text-white font-semibold px-5 py-3 rounded-xl">Member Login</Link>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-sm text-slate-300">
            <div className="flex gap-3"><MapPin className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Bellville Athletics Stadium</p><p>Carl Cronje Drive, Bellville, Cape Town</p></div></div>
            <div className="flex gap-3"><Clock className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Training Times</p><p>Monday – Friday, 16:00 to 19:00</p></div></div>
          </div>
        </div>
      </section>

      <section id="disciplines" className="py-14 px-4 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">Track & Field Disciplines</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {disciplines?.map((d) => (
            <div key={d.id} className="bg-white p-5 rounded-2xl border shadow-sm">
              <h3 className="font-bold text-base mb-1">{d.name}</h3>
              <p className="text-xs text-amber-700 font-semibold mb-2">{d.training_days}</p>
              <p className="text-sm text-slate-600">{d.description}</p>
            </div>
          ))}
        </div>
      </section>

      {coaches && coaches.length > 0 && (
        <section id="coaches" className="py-14 px-4 bg-white border-t">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Users className="w-6 h-6 text-amber-500" /> Club Coaching Staff</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {coaches.map((c) => (
                <div key={c.id} className="bg-slate-50 p-5 rounded-2xl border">
                  <span className="text-xs font-bold uppercase text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{c.specialty}</span>
                  <h3 className="font-bold text-lg mt-2">{c.full_name}</h3>
                  {c.bio && <p className="text-sm text-slate-600 mt-1.5">{c.bio}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="fees" className="py-14 px-4 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">2027 Membership & ASA/WPA Licensing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {fees?.map((fee) => (
            <div key={fee.id} className="border rounded-2xl p-6 bg-white shadow-sm flex flex-col justify-between">
              <div>
                <span className="uppercase text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{fee.category}</span>
                <h3 className="font-bold mt-2">{fee.label}</h3>
                <p className="text-sm text-slate-600 mt-3">WPA Licence: <strong>R {Number(fee.wpa_licence_fee_zar).toFixed(2)}</strong></p>
                <p className="text-sm text-slate-600">Club Fee: <strong>{Number(fee.club_fee_zar) > 0 ? `R ${Number(fee.club_fee_zar).toFixed(2)}` : 'TBC'}</strong></p>
                <p className="text-base font-bold mt-2 pt-2 border-t">Total: R {Number(fee.total_fee_zar).toFixed(2)}</p>
              </div>
              <Link href="/register" className="mt-5 block text-center bg-slate-900 text-white font-semibold py-2 rounded-xl text-sm">Apply Now</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="events" className="py-14 px-4 bg-white border-t">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Calendar className="w-6 h-6 text-amber-500" /> Upcoming WPA & Club Fixtures</h2>
          {events && events.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {events.map((ev) => (
                <div key={ev.id} className="bg-slate-50 p-5 rounded-2xl border flex items-start gap-4">
                  <div className="bg-amber-100 text-amber-900 px-3 py-2 rounded-xl text-center shrink-0">
                    <span className="text-xs font-bold block">{ev.event_date}</span>
                    <span className="text-[10px] font-bold uppercase">{ev.governing_body}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{ev.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{ev.venue}</p>
                    {ev.description && <p className="text-sm text-slate-600 mt-1.5">{ev.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 bg-slate-50 border rounded-xl p-6 text-center">Upcoming 2027 WPA & Bellville Athletics Club fixtures will appear here once added by club admin.</p>
          )}
        </div>
      </section>
    </div>
  )
}
