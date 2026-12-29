'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { CheckCircle2, Clock, Upload, AlertCircle, LogOut, Award } from 'lucide-react'

export default function AthletePortal() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingPop, setUploadingPop] = useState(false)
  const [profile, setProfile] = useState<any>(null)
  const [membership, setMembership] = useState<any>(null)
  const [fees, setFees] = useState<any[]>([])
  const [coaches, setCoaches] = useState<any[]>([])
  const [disciplines, setDisciplines] = useState<any[]>([])
  const [coachId, setCoachId] = useState("")
  const [disciplineId, setDisciplineId] = useState("")
  const [bank, setBank] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [idNumber, setIdNumber] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female'>('Male')
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [medicalConditions, setMedicalConditions] = useState('')
  const [guardianName, setGuardianName] = useState('')
  const [guardianPhone, setGuardianPhone] = useState('')
  const [indemnityAccepted, setIndemnityAccepted] = useState(false)
  const [idFile, setIdFile] = useState<File | null>(null)
  const [popFile, setPopFile] = useState<File | null>(null)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (prof) {
      setProfile(prof); setIdNumber(prof.id_number || ''); setDob(prof.date_of_birth || '')
      if (prof.gender) setGender(prof.gender)
      setEmergencyName(prof.emergency_contact_name || ''); setEmergencyPhone(prof.emergency_contact_phone || '')
      setMedicalConditions(prof.medical_conditions || ''); setGuardianName(prof.guardian_name || ''); setGuardianPhone(prof.guardian_phone || '')
    }
    const { data: mem } = await supabase.from('memberships').select('*').eq('athlete_id', user.id).eq('season_year', 2027).maybeSingle()
    setMembership(mem)
    const [{ data: feeList }, { data: coachList }, { data: discList }] = await Promise.all([
      supabase.from("fee_structures").select("*").eq("season_year", 2027).eq("is_active", true),
      supabase.from("coaches").select("id, full_name, specialty").eq("active", true).order("full_name"),
      supabase.from("disciplines").select("id, name").eq("active", true).order("name"),
    ])
    setCoaches(coachList || []); setDisciplines(discList || [])
    const { data: bankInfo } = await supabase.from('club_settings').select('*').eq('id', 1).maybeSingle()
    setBank(bankInfo); setFees(feeList || []); setLoading(false)
  }

  const computedCategory = !dob ? 'senior' : new Date(dob).getFullYear() >= 2008 ? 'junior' : (2027 - new Date(dob).getFullYear() >= 35 ? 'masters' : 'senior')
  const selectedFee = fees.find((f) => f.category === computedCategory)
  const isJunior = computedCategory === 'junior'

  async function handleApplicationSubmit(e: React.FormEvent) {
    e.preventDefault(); setSubmitting(true); setError(null)
    if (isJunior && !idFile) { setError('Junior athletes (born 2008+) must upload an ID or Birth Certificate.'); setSubmitting(false); return }
    if (!indemnityAccepted) { setError('Please accept the club indemnity.'); setSubmitting(false); return }
    try {
      const { error: profErr } = await supabase.from('profiles').update({
        id_number: idNumber.trim(), date_of_birth: dob, gender, emergency_contact_name: emergencyName.trim(),
        emergency_contact_phone: emergencyPhone.trim(), medical_conditions: medicalConditions.trim(),
        guardian_name: isJunior ? guardianName.trim() : null, guardian_phone: isJunior ? guardianPhone.trim() : null,
      }).eq('id', profile.id)
      if (profErr) throw profErr
      let uploadedIdPath = null
      if (idFile) {
        const filePath = `${profile.id}/id-2027-${Date.now()}.${idFile.name.split('.').pop()}`
        const { error: upErr } = await supabase.storage.from('athlete-ids').upload(filePath, idFile)
        if (upErr) throw upErr
        uploadedIdPath = filePath
      }
      const cleanSurname = (profile.last_name || 'ATHLETE').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8)
      const eftRef = `BAC2027-${cleanSurname}-${Math.floor(1000 + Math.random() * 9000)}`
      const { error: memErr } = await supabase.from('memberships').insert({
        athlete_id: profile.id, season_year: 2027, category: computedCategory, coach_id: coachId || null, discipline_id: disciplineId || null, id_document_path: uploadedIdPath,
        indemnity_accepted: true, indemnity_signed_at: new Date().toISOString(),
        indemnity_signer_name: isJunior ? guardianName.trim() : `${profile.first_name} ${profile.last_name}`,
        eft_reference: eftRef, amount_due_zar: selectedFee ? Number(selectedFee.total_fee_zar) : 0,
        payment_status: 'pending_upload', licence_status: 'unassigned',
      })
      if (memErr) throw memErr
      setSuccessMsg('2027 application submitted! Make your EFT and upload Proof of Payment below.')
      await loadData()
    } catch (err: any) { setError(err.message) } finally { setSubmitting(false) }
  }

  async function handlePopUpload(e: React.FormEvent) {
    e.preventDefault(); if (!popFile || !membership) return
    setUploadingPop(true); setError(null)
    try {
      const filePath = `${profile.id}/pop-2027-${Date.now()}.${popFile.name.split('.').pop()}`
      const { error: upErr } = await supabase.storage.from('eft-pops').upload(filePath, popFile)
      if (upErr) throw upErr
      const { error: updErr } = await supabase.from('memberships').update({ pop_document_path: filePath, payment_status: 'pending_verification' }).eq('id', membership.id)
      if (updErr) throw updErr
      setSuccessMsg('Proof of Payment uploaded! Admins will verify your EFT and assign your 2027 licence.')
      setPopFile(null); await loadData()
    } catch (err: any) { setError(err.message) } finally { setUploadingPop(false) }
  }

  async function handleSignOut() { await supabase.auth.signOut(); router.push('/'); router.refresh() }
  if (loading) return <div className="p-12 text-center text-slate-600">Loading Portal...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {profile?.first_name} {profile?.last_name}</h1>
          <p className="text-sm text-slate-600">2027 Membership & ASA/WPA Licensing Portal</p>
        </div>
        <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 text-sm bg-white border px-3.5 py-2 rounded-xl"><LogOut className="w-4 h-4" /> Sign Out</button>
      </div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl mb-5 text-sm flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
      {successMsg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl mb-5 text-sm flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{successMsg}</div>}

      {membership ? (
        <div className="bg-white border rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex flex-wrap justify-between gap-2 border-b pb-4">
            <div><span className="text-xs font-bold uppercase text-amber-600">2027 {membership.category}</span><h2 className="text-lg font-bold">Application Status</h2></div>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 capitalize">Payment: {membership.payment_status.replace('_', ' ')}</span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 capitalize">Licence: {membership.licence_status.replace('_', ' ')}</span>
            </div>
          </div>
          {membership.asa_licence_number ? (
            <div className="bg-emerald-950 text-white p-5 rounded-xl flex justify-between items-center">
              <div><p className="text-emerald-300 text-xs font-bold uppercase">2027 ASA / WPA Licence Number</p><p className="text-3xl font-extrabold mt-1">{membership.asa_licence_number}</p></div>
              <Award className="w-10 h-10 text-amber-400" />
            </div>
          ) : (
            <div className="bg-slate-50 border p-3.5 rounded-xl text-sm flex gap-2 items-center"><Clock className="w-4 h-4 text-amber-500 shrink-0" /><span>Licence number will appear here once your EFT POP is verified.</span></div>
          )}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-900 text-white p-5 rounded-xl text-sm space-y-1.5">
              <p className="font-bold text-amber-400 uppercase text-xs mb-2">Club EFT Banking Details</p>
              <p>Account Name: <strong>{bank?.account_name || "Bellville Athletics Club"}</strong></p>
              <p>Bank: <strong>{bank?.bank_name || "ABSA Bank"}</strong> ({bank?.account_type || "Current"})</p>
              <p>Account No: <strong className="font-mono">{bank?.account_number || "TBC"}</strong></p>
              <p>Branch Code: <strong className="font-mono">{bank?.branch_code || "632005"}</strong></p>
              <p>Amount Due: <strong>R {Number(membership.amount_due_zar).toFixed(2)}</strong></p>
              <p className="pt-2 text-xs text-slate-400">Mandatory EFT Reference:</p>
              <span className="inline-block bg-amber-500 text-slate-950 font-mono font-bold px-2.5 py-1 rounded">{membership.eft_reference}</span>
            </div>
            <form onSubmit={handlePopUpload} className="border p-5 rounded-xl flex flex-col justify-between space-y-3">
              <div>
                <h3 className="font-bold text-sm mb-1">Upload Proof of Payment (POP)</h3>
                <p className="text-xs text-slate-600">{membership.pop_document_path ? 'POP uploaded. Upload a new file below to replace it.' : 'Attach your bank EFT confirmation PDF or screenshot.'}</p>
              </div>
              <input type="file" accept=".pdf,image/*" required onChange={(e) => setPopFile(e.target.files?.[0] || null)} className="text-xs" />
              <button type="submit" disabled={uploadingPop || !popFile} className="w-full bg-slate-900 text-white font-semibold py-2 rounded-xl text-sm flex justify-center items-center gap-1.5"><Upload className="w-4 h-4" />{uploadingPop ? 'Uploading...' : 'Upload POP'}</button>
            </form>
          </div>
        </div>
      ) : (
        <form onSubmit={handleApplicationSubmit} className="bg-white border rounded-2xl p-6 space-y-5 shadow-sm">
          <h2 className="text-lg font-bold">2027 Club & ASA/WPA Licence Application</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div><label className="block text-xs font-medium mb-1">SA ID / Passport</label><input type="text" required value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">Date of Birth</label><input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">Gender</label><select value={gender} onChange={(e) => setGender(e.target.value as 'Male' | 'Female')} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option value="Male">Male</option><option value="Female">Female</option></select></div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Primary Discipline</label>
              <select required value={disciplineId} onChange={(e) => setDisciplineId(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                <option value="">Select Discipline...</option>
                {disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Training Coach</label>
              <select required value={coachId} onChange={(e) => setCoachId(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                <option value="">Select Coach...</option>
                {coaches.map((c) => <option key={c.id} value={c.id}>{c.full_name} ({c.specialty})</option>)}
              </select>
            </div>
          </div>

          {dob && selectedFee && <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex justify-between items-center text-sm"><span><strong>{selectedFee.label}</strong></span><span className="font-bold">R {Number(selectedFee.total_fee_zar).toFixed(2)}</span></div>}
          {isJunior && (
            <div className="bg-slate-50 border p-4 rounded-xl space-y-3">
              <p className="font-bold text-xs uppercase text-slate-700">Junior Requirements (Born 2008+)</p>
              <div className="grid md:grid-cols-2 gap-3">
                <input type="text" required placeholder="Parent/Guardian Full Name" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
                <input type="tel" required placeholder="Parent/Guardian Phone" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
              </div>
              <div><label className="block text-xs font-medium mb-1">Upload ID or Birth Certificate</label><input type="file" accept=".pdf,image/*" required onChange={(e) => setIdFile(e.target.files?.[0] || null)} className="text-xs" /></div>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-3">
            <input type="text" required placeholder="Emergency Contact Name" value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
            <input type="tel" required placeholder="Emergency Contact Phone" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
          </div>
          <input type="text" placeholder="Medical Conditions / Allergies (Optional)" value={medicalConditions} onChange={(e) => setMedicalConditions(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border">
            <input type="checkbox" checked={indemnityAccepted} onChange={(e) => setIndemnityAccepted(e.target.checked)} className="mt-0.5" />
            <span>I agree to abide by the rules of Bellville Athletics Club, WPA, and ASA, and indemnify the club against injury or loss.</span>
          </label>
          <button type="submit" disabled={submitting} className="w-full bg-amber-500 text-slate-950 font-bold py-3 rounded-xl">{submitting ? 'Submitting...' : 'Submit Application & Generate EFT Reference'}</button>
        </form>
      )}
    </div>
  )
}
