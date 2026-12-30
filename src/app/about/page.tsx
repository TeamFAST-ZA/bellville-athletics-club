import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Award, History, Users, ArrowRight, Globe } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AboutPage() {
  const supabase = await createClient()
  const { data: reps } = await supabase
    .from('international_athletes')
    .select('*')
    .order('is_recent', { ascending: false })
    .order('full_name')

  const recent = (reps || []).filter((r) => r.is_recent)
  const legends = (reps || []).filter((r) => !r.is_recent)

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-10 space-y-4">
        <p className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
          <Award className="w-4 h-4" /> Founded 1933 • Bellville Athletics Stadium
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold">About Bellville Athletics Club</h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Welcoming athletes aged 9 and older across all Track & Field disciplines, Bellville Athletics Club pairs grassroots youth development with internationally qualified coaching in Cape Town.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-2xl p-6 space-y-3 shadow-sm">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-amber-500" /> Our History & Heritage
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            The club began in 1933 as the Parow Athletics and Cycling Club, becoming the Bellville Athletics and Cycling Club in 1938. In 1958, the athletics and cycling sections separated, establishing Bellville Athletics Club as an independent athletics body.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            As road running expanded in 1982, the club structured dedicated Track & Field and Road Running committees under the unified Bellville Athletics Club banner—consistently contributing top junior and senior athletes to Western Province Athletics (WPA) and Athletics South Africa (ASA) squads.
          </p>
        </div>

        <div className="bg-white border rounded-2xl p-6 space-y-3 shadow-sm">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" /> Inclusive Excellence
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Located on Carl Cronje Drive in Bellville, our coaching team delivers structured weekday sessions from 16:00 to 19:00 across sprints, hurdles, jumps, throws, middle/long distance, race walking, and multi-events.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            We promote fair, non-discriminatory athlete development under the constitutions and rules of WPA, ASA, and World Athletics.
          </p>
          <div className="pt-2">
            <Link href="/register" className="inline-flex items-center gap-1.5 bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-amber-400 transition">
              Join for 2027 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Globe className="w-5 h-5 text-amber-500" /> Recent International Representatives
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Bellville Athletics Club athletes representing South Africa at the Olympics, World Athletics Championships, World U20, and African Championships:
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {recent.map((r) => (
              <div key={r.id} className="bg-slate-950 text-white p-4 rounded-xl border border-slate-800">
                <p className="font-bold text-sm text-amber-400">{r.full_name}</p>
                {r.event && <p className="text-xs text-slate-200 mt-0.5">{r.event}</p>}
                {r.championship_years && <p className="text-[11px] text-slate-400 mt-1">{r.championship_years}</p>}
              </div>
            ))}
          </div>
        </div>

        {legends.length > 0 && (
          <div className="pt-5 border-t">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
              Club Heritage & Past International Representatives
            </h3>
            <div className="flex flex-wrap gap-2">
              {legends.map((r) => (
                <span key={r.id} title={[r.event, r.championship_years].filter(Boolean).join(' • ')} className="text-xs font-semibold bg-slate-100 text-slate-800 border px-3 py-1.5 rounded-full">
                  {r.full_name}{r.event ? ` (${r.event})` : ''}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
