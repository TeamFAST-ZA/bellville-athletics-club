'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import AdminContentManager from '@/components/AdminContentManager'
import AdminBankSettings from '@/components/AdminBankSettings'
import AdminKitManager from '@/components/AdminKitManager'
import AdminNewsWriters from '@/components/AdminNewsWriters'
import { CheckCircle, XCircle, Eye, Download, Award, ShieldCheck } from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()
  const [tab, setTab] = useState<'applications' | 'fees' | 'content' | 'kit' | 'writers'>('applications')
  const [memberships, setMemberships] = useState<any[]>([])
  const [fees, setFees] = useState<any[]>([])
  const [coachesList, setCoachesList] = useState<any[]>([])
  const [licenceInputs, setLicenceInputs] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => { loadAdminData() }, [])

  async function loadAdminData() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const { data: mems } = await supabase.from('memberships').select('*, profiles:athlete_id(*)').eq('season_year', 2027).order('created_at', { ascending: false })
    setMemberships(mems || [])
    const initialInputs: Record<string, string> = {}
    mems?.forEach((m) => { if (m.asa_licence_number) initialInputs[m.id] = m.asa_licence_number })
    setLicenceInputs(initialInputs)
    const [{ data: feeRows }, { data: cRows }] = await Promise.all([
      supabase.from("fee_structures").select("*").eq("season_year", 2027).order("wpa_licence_fee_zar"),
      supabase.from("coaches").select("id, full_name, specialty").eq("active", true).order("full_name"),
    ])
    setCoachesList(cRows || [])
    setFees(feeRows || []); setLoading(false)
  }

  async function openPrivateDoc(bucket: 'eft-pops' | 'athlete-ids', path: string) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300)
    if (error || !data?.signedUrl) { alert('Unable to open document.'); return }
    window.open(data.signedUrl, '_blank')
  }

  async function verifyPayment(id: string, status: 'verified' | 'rejected') {
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('memberships').update({ payment_status: status, payment_verified_by: user?.id, payment_verified_at: new Date().toISOString() }).eq('id', id)
    setMsg(`Payment marked as ${status}.`); await loadAdminData()
  }

  async function assignCoach(membershipId: string, newCoachId: string) {
    await supabase.from("memberships").update({ coach_id: newCoachId || null }).eq("id", membershipId)
    setMsg("Athlete squad allocation updated!"); await loadAdminData()
  }

  async function toggleIdVerified(id: string, current: boolean) {
    await supabase.from('memberships').update({ id_verified: !current }).eq('id', id)
    setMsg('Junior ID verification updated.'); await loadAdminData()
  }

  async function allocateLicence(id: string) {
    const num = (licenceInputs[id] || '').trim()
    if (!num) { alert('Enter an ASA/WPA licence number first.'); return }
    const { error } = await supabase.from('memberships').update({ asa_licence_number: num, licence_status: 'allocated', licence_allocated_at: new Date().toISOString() }).eq('id', id)
    if (error) { alert(error.message); return }
    setMsg(`ASA Licence #${num} allocated!`); await loadAdminData()
  }

  async function updateFee(feeId: string, clubFee: number, wpaFee: number) {
    const { error } = await supabase.from('fee_structures').update({ club_fee_zar: clubFee, wpa_licence_fee_zar: wpaFee }).eq('id', feeId)
    if (error) { alert(error.message); return }
    setMsg('2027 Fee structure updated!'); await loadAdminData()
  }

  function exportWpaCsv() {
    const verified = memberships.filter((m) => m.payment_status === 'verified')
    const headers = ['Season', 'Category', 'ASA_Licence_No', 'First_Name', 'Surname', 'ID_Number', 'DOB', 'Gender', 'Email', 'Phone', 'EFT_Reference']
    const rows = verified.map((m) => [m.season_year, m.category.toUpperCase(), m.asa_licence_number || 'PENDING', m.profiles?.first_name || '', m.profiles?.last_name || '', `"${m.profiles?.id_number || ''}"`, m.profiles?.date_of_birth || '', m.profiles?.gender || '', m.profiles?.email || '', `"${m.profiles?.phone || ''}"`, m.eft_reference])
    const blob = new Blob([[headers.join(','), ...rows.map((r) => r.join(','))].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `Bellville-AC-WPA-2027-${new Date().toISOString().split('T')[0]}.csv`; link.click()
  }

  if (loading) return <div className="p-12 text-center text-slate-600">Loading Admin Dashboard...</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-amber-500" /> Club Admin & WPA Licensing</h1>
          <p className="text-sm text-slate-600">Manage 2027 applications, ZAR fees, coaches, disciplines, and upcoming fixtures.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setTab('applications')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'applications' ? 'bg-slate-900 text-white' : 'bg-white border'}`}>Applications ({memberships.length})</button>
          <button onClick={() => setTab('fees')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'fees' ? 'bg-slate-900 text-white' : 'bg-white border'}`}>R 2027 Fees</button>
          <button onClick={() => setTab('content')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'content' ? 'bg-slate-900 text-white' : 'bg-white border'}`}>Coaches, Disciplines & Events</button>
          <button onClick={() => setTab('kit')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'kit' ? 'bg-slate-900 text-white' : 'bg-white border'}`}>Club Kit</button>
          <button onClick={() => setTab('writers')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${tab === 'writers' ? 'bg-slate-900 text-white' : 'bg-white border'}`}>News Writers</button>
          <button onClick={exportWpaCsv} className="bg-amber-500 text-slate-950 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5"><Download className="w-4 h-4" /> Export WPA CSV</button>
        </div>
      </div>

      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-400">2027 Applications</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{memberships.length}</p>
        </div>
        <div className="bg-white border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-amber-600">Pending POP Review</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{memberships.filter((m) => m.payment_status === "pending_verification").length}</p>
        </div>
        <div className="bg-white border rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-emerald-600">Licences Issued</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{memberships.filter((m) => m.asa_licence_number).length}</p>
        </div>
        <div className="bg-slate-950 text-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-amber-400">Verified Fees (ZAR)</p>
          <p className="text-2xl font-extrabold mt-1">R {memberships.filter((m) => m.payment_status === "verified").reduce((s, m) => s + Number(m.amount_due_zar || 0), 0).toFixed(0)}</p>
        </div>
      </div>

      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl mb-5 text-sm">{msg}</div>}

      {tab === 'applications' && (
        <div className="bg-white border rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white text-xs uppercase">
              <tr><th className="p-4">Athlete & Category</th><th className="p-4">EFT Ref & POP</th><th className="p-4">Assigned Coach</th><th className="p-4">ID Check</th><th className="p-4">2027 ASA Licence</th></tr>
            </thead>
            <tbody className="divide-y">
              {memberships.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-4"><p className="font-bold">{m.profiles?.first_name} {m.profiles?.last_name}</p><a href={"/admin/print/" + m.id} target="_blank" rel="noopener noreferrer" className="inline-block mt-1 text-xs font-semibold text-amber-700 underline">Print 2027 ASA & Club Forms</a><p className="text-xs text-slate-500">ID: {m.profiles?.id_number} • <span className="uppercase font-semibold text-amber-700">{m.category}</span></p></td>
                  <td className="p-4 space-y-1.5">
                    <p className="font-mono text-xs font-bold">{m.eft_reference} (R {Number(m.amount_due_zar).toFixed(2)})</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 capitalize">{m.payment_status.replace('_', ' ')}</span>
                      {m.pop_document_path && <button onClick={() => openPrivateDoc('eft-pops', m.pop_document_path)} className="text-xs text-blue-600 underline flex items-center gap-1"><Eye className="w-3 h-3" /> View POP</button>}
                      <button onClick={() => verifyPayment(m.id, 'verified')} className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold"><CheckCircle className="w-3 h-3 inline" /> Approve</button>
                      <button onClick={() => verifyPayment(m.id, 'rejected')} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded"><XCircle className="w-3 h-3 inline" /> Reject</button>
                    </div>
                  </td>
                  <td className="p-4">
                    <select
                      value={m.coach_id || ""}
                      onChange={(e) => assignCoach(m.id, e.target.value)}
                      className="px-2.5 py-1.5 border rounded-lg text-xs bg-white max-w-[170px]"
                    >
                      <option value="">Unassigned</option>
                      {coachesList.map((c) => (
                        <option key={c.id} value={c.id}>{c.full_name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    {m.id_document_path ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => openPrivateDoc('athlete-ids', m.id_document_path)} className="text-xs text-blue-600 underline flex items-center gap-1"><Eye className="w-3 h-3" /> View ID</button>
                        <button onClick={() => toggleIdVerified(m.id, m.id_verified)} className={`text-xs px-2 py-0.5 rounded font-semibold ${m.id_verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{m.id_verified ? 'Verified' : 'Mark Verified'}</button>
                      </div>
                    ) : <span className="text-xs text-slate-400">N/A</span>}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <input type="text" placeholder="e.g. 12345" value={licenceInputs[m.id] || ''} onChange={(e) => setLicenceInputs({ ...licenceInputs, [m.id]: e.target.value })} className="w-28 px-2.5 py-1.5 border rounded-lg text-xs font-mono" />
                      <button onClick={() => allocateLicence(m.id)} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> Save</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'fees' && (
        <div className="space-y-6">
          <AdminBankSettings />
        <div className="grid md:grid-cols-3 gap-6">
          {fees.map((f) => (
            <div key={f.id} className="bg-white border rounded-2xl p-6 space-y-4 shadow-sm">
              <span className="uppercase text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{f.category}</span>
              <h3 className="font-bold">{f.label}</h3>
              <div><label className="block text-xs font-medium mb-1">Club Membership Fee (R / ZAR)</label><input type="number" defaultValue={f.club_fee_zar} id={`club-${f.id}`} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
              <div><label className="block text-xs font-medium mb-1">2027 WPA Licence Fee (R / ZAR)</label><input type="number" defaultValue={f.wpa_licence_fee_zar} id={`wpa-${f.id}`} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
              <button onClick={() => updateFee(f.id, Number((document.getElementById(`club-${f.id}`) as HTMLInputElement).value), Number((document.getElementById(`wpa-${f.id}`) as HTMLInputElement).value))} className="w-full bg-slate-900 text-white font-semibold py-2 rounded-xl text-sm">Update 2027 Fee</button>
            </div>
          ))}
          </div>
        </div>
      )}

      {tab === 'content' && <AdminContentManager />}

      {tab === 'kit' && <AdminKitManager />}

      {tab === 'writers' && <AdminNewsWriters />}
    </div>
  )
}
