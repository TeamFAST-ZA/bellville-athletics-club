import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Users, Phone, Mail, Award, ArrowRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CoachesPage() {
  const supabase = await createClient()
  const { data: coaches } = await supabase.from('coaches').select('*').eq('active', true).order('full_name')

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="bg-gradient-to-r from-slate-950 to-rose-950 text-white rounded-3xl p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-2">
            <Award className="w-4 h-4" /> ASA &amp; World Athletics Accredited
          </p>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <Users className="w-7 h-7 text-amber-400" /> Club Coaching Staff
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Select your preferred event coach during 2027 online registration.
          </p>
        </div>
        <Link href="/register" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-3 rounded-xl text-sm inline-flex items-center gap-1.5 transition">
          Register 2027 <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {coaches?.map((c) => {
          const initials = (c.full_name || 'AC')
            .split(' ')
            .map((n: string) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
          return (
            <div key={c.id} className="bg-white p-6 rounded-2xl border shadow-sm hover:border-amber-400 transition flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-slate-950 text-amber-400 font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-900 leading-tight">{c.full_name}</h2>
                    <span className="inline-block mt-1 text-[11px] font-bold uppercase text-rose-900 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                      {c.specialty}
                    </span>
                  </div>
                </div>
                {c.bio && <p className="text-sm text-slate-600 leading-relaxed">{c.bio}</p>}
              </div>
              {(c.phone || c.email) && (
                <div className="mt-5 pt-3 border-t space-y-1.5 text-xs text-slate-600">
                  {c.phone && (
                    <a href={`tel:${c.phone.replace(/\s+/g, '')}`} className="flex items-center gap-2 hover:text-slate-950">
                      <Phone className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {c.phone}
                    </a>
                  )}
                  {c.email && (
                    <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-slate-950 truncate">
                      <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {c.email}
                    </a>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
