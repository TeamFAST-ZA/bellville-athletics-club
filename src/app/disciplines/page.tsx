import { createClient } from '@/utils/supabase/server'
import { Clock } from 'lucide-react'

export default async function DisciplinesPage() {
  const supabase = await createClient()
  const { data: disciplines } = await supabase.from('disciplines').select('*').eq('active', true).order('name')

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Track & Field Disciplines</h1>
      <p className="text-slate-600 mb-8">Specialized coaching across all stadium events at Bellville Athletics Stadium.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {disciplines?.map((d) => (
          <div key={d.id} className="bg-white p-6 rounded-2xl border shadow-sm">
            <h2 className="font-bold text-lg mb-1">{d.name}</h2>
            <p className="text-xs text-amber-700 font-semibold flex items-center gap-1 mb-3"><Clock className="w-3.5 h-3.5" /> {d.training_days}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{d.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
