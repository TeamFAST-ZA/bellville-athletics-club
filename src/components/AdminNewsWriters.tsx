'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Newspaper, UserPlus, UserMinus } from 'lucide-react'

export default function AdminNewsWriters() {
  const supabase = createClient()
  const [writers, setWriters] = useState<any[]>([])
  const [email, setEmail] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => { loadWriters() }, [])

  async function loadWriters() {
    const { data } = await supabase.from('profiles').select('id, first_name, last_name, email, role').eq('role', 'news_editor').order('first_name')
    setWriters(data || [])
  }

  async function toggleAccess(targetEmail: string, grant: boolean) {
    setMsg(null)
    const { data, error } = await supabase.rpc('set_news_editor_by_email', { target_email: targetEmail, grant_access: grant })
    if (error) { setMsg(error.message); return }
    if (data === 'NOT_REGISTERED') setMsg('No account found with that email. Ask the writer to register on the site first.')
    else if (data === 'IS_ADMIN') setMsg('That user is already a full Club Admin (and already has news publishing access).')
    else { setMsg(grant ? `News Editor access granted to ${targetEmail}!` : `Access revoked for ${targetEmail}.`); setEmail(''); loadWriters() }
  }

  return (
    <div className="space-y-6">
      {msg && <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-xs font-medium">{msg}</div>}
      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={(e) => { e.preventDefault(); toggleAccess(email, true) }} className="bg-white border rounded-2xl p-5 space-y-3 h-fit shadow-sm">
          <h3 className="font-bold text-sm flex items-center gap-1.5"><Newspaper className="w-4 h-4 text-amber-500" /> Grant News Writer Access</h3>
          <p className="text-xs text-slate-600 leading-relaxed">Writers can only publish or delete Bellville AC news articles at <code className="font-mono">/news-editor</code>—they cannot access Admin, athlete records, or banking.</p>
          <input required type="email" placeholder="Writer's registered email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5"><UserPlus className="w-4 h-4" /> Grant Writer Access</button>
        </form>

        <div className="md:col-span-2 space-y-2.5">
          <h3 className="font-bold text-sm">Active News Writers ({writers.length})</h3>
          {writers.length === 0 ? (
            <div className="bg-white border rounded-2xl p-6 text-xs text-slate-500">No dedicated news writers assigned yet. Admins can also publish at /news-editor anytime.</div>
          ) : writers.map((w) => (
            <div key={w.id} className="bg-white border rounded-xl p-4 flex justify-between items-center gap-3">
              <div>
                <p className="font-bold text-sm">{w.first_name} {w.last_name}</p>
                <p className="text-xs text-slate-500">{w.email}</p>
              </div>
              <button onClick={() => toggleAccess(w.email, false)} className="text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg flex items-center gap-1">
                <UserMinus className="w-3.5 h-3.5" /> Revoke Access
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
