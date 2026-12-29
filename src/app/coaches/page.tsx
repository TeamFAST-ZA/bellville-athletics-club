import { createClient } from '@/utils/supabase/server'
import { Users, Phone, Mail } from 'lucide-react'

export default async function CoachesPage() {
  const supabase = await createClient()
  const { data: coaches } = await supabase.from('coaches').select('*').eq('active', true).order('full_name')

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-2"><Users className="w-7 h-7 text-amber-500" /> Club Coaching Staff</h1>
      <p className="text-slate-600 mb-8">Qualified ASA & World Athletics coaches across sprints, hurdles, jumps, throws, and distance.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {coaches?.map((c) => (
          <div key={c.id} className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded">{c.specialty}</span>
              <h2 className="font-bold text-lg mt-3">{c.full_name}</h2>
              {c.bio && <p className="text-sm text-slate-600 mt-2">{c.bio}</p>}
            </div>
            {(c.phone || c.email) && (
              <div className="mt-4 pt-3 border-t space-y-1 text-xs text-slate-500">
                {c.phone && <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-amber-500" /> {c.phone}</p>}
                {c.email && <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-amber-500" /> {c.email}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
