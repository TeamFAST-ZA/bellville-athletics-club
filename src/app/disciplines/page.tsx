import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Clock, Trophy, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DisciplinesPage() {
  const supabase = await createClient()
  const { data: disciplines } = await supabase.from('disciplines').select('*').eq('active', true).order('name')

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="bg-gradient-to-r from-slate-950 to-rose-950 text-white rounded-3xl p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Trophy className="w-4 h-4" /> Bellville Athletics Stadium • 16:00 – 19:00
          </p>
          <h1 className="text-3xl font-extrabold">Track &amp; Field Disciplines</h1>
          <p className="text-slate-300 text-sm mt-1">
            Structured coaching programs across sprints, hurdles, jumps, throws, distance, and multi-events.
          </p>
        </div>
        <Link href="/coaches" className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-1.5 transition">
          Meet Our Coaches <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {disciplines?.map((d) => (
          <div key={d.id} className="bg-white p-6 rounded-2xl border shadow-sm hover:border-amber-400 transition flex flex-col justify-between">
            <div>
              <h2 className="font-bold text-lg text-slate-900 mb-2">{d.name}</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg mb-3">
                <Clock className="w-3.5 h-3.5" /> {d.training_days}
              </span>
              <p className="text-sm text-slate-600 leading-relaxed">{d.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
