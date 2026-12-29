import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Users, Phone, HeartPulse, Award, ShieldAlert } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CoachSquadPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile || (profile.role !== 'coach' && profile.role !== 'admin')) redirect('/portal')

  const { data: coachRecord } = await supabase
    .from('coaches')
    .select('*')
    .or(`profile_id.eq.${user.id},email.ilike.${profile.email}`)
    .maybeSingle()

  const { data: squad } = coachRecord
    ? await supabase
        .from('memberships')
        .select('*, profiles:athlete_id(*), disciplines:discipline_id(name)')
        .eq('coach_id', coachRecord.id)
        .eq('season_year', 2027)
        .order('created_at', { ascending: false })
    : { data: [] }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-amber-500" /> My 2027 Training Squad
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {coachRecord
            ? `Coach ${coachRecord.full_name} • ${coachRecord.specialty} (${squad?.length || 0} athletes)`
            : 'Your account is not linked to a coach profile yet. Contact Club Admin.'}
        </p>
      </div>

      {!coachRecord ? (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-5 rounded-2xl text-sm flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          Ask the Bellville Athletics Club administrator to link your email ({profile.email}) to your coach profile in Admin.
        </div>
      ) : squad && squad.length > 0 ? (
        <div className="bg-white border rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white text-xs uppercase">
              <tr>
                <th className="p-4">Athlete</th>
                <th className="p-4">Category & Discipline</th>
                <th className="p-4">Contact & Emergency</th>
                <th className="p-4">Medical Notes</th>
                <th className="p-4">2027 Licence</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {squad.map((m: any) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-4">
                    <p className="font-bold text-slate-900">{m.profiles?.first_name} {m.profiles?.last_name}</p>
                    <p className="text-xs text-slate-500">DOB: {m.profiles?.date_of_birth || 'N/A'} • {m.profiles?.gender}</p>
                  </td>
                  <td className="p-4">
                    <span className="uppercase text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{m.category}</span>
                    <p className="text-xs text-slate-600 mt-1">{m.disciplines?.name || 'General'}</p>
                  </td>
                  <td className="p-4 text-xs space-y-1">
                    <p className="flex items-center gap-1 font-medium"><Phone className="w-3.5 h-3.5 text-amber-500" /> {m.profiles?.phone || 'N/A'}</p>
                    <p className="text-slate-500">ICE: {m.profiles?.emergency_contact_name} ({m.profiles?.emergency_contact_phone})</p>
                  </td>
                  <td className="p-4 text-xs">
                    {m.profiles?.medical_conditions ? (
                      <span className="inline-flex items-center gap-1 text-red-700 bg-red-50 px-2 py-1 rounded-lg font-medium">
                        <HeartPulse className="w-3.5 h-3.5" /> {m.profiles.medical_conditions}
                      </span>
                    ) : <span className="text-slate-400">None</span>}
                  </td>
                  <td className="p-4 text-xs">
                    {m.asa_licence_number ? (
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                        <Award className="w-3.5 h-3.5" /> #{m.asa_licence_number}
                      </span>
                    ) : <span className="text-slate-500 capitalize">{m.licence_status.replace('_', ' ')}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border rounded-2xl p-8 text-center text-sm text-slate-500">
          No athletes have been allocated to your 2027 squad yet.
        </div>
      )}
    </div>
  )
}
