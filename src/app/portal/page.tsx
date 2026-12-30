'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import SignaturePad from '@/components/SignaturePad'
import { CheckCircle2, Clock, Upload, AlertCircle, LogOut, Award } from 'lucide-react'

const BELLVILLE_EVENTS = [
  'Sprints / Naellope', 'Hurdles / Hekkies', 'Middle / Long Distance',
  'Steeple Chase / Hindernis', 'High Jump / Hoogspring', 'Pole Vault / Paalspring',
  'Long Jump / Verspring', 'Triple Jump / Driesprong', 'Shot Put / Gewigstoot',
  'Discus Throw / Diskusgooi', 'Javelin Throw / Spiesgooi', 'Hammer Throw / Hamergooi',
  'Race Walking / Stap', 'Multi Events / Veelkamp',
]

export default function AthletePortal() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingPop, setUploadingPop] = useState(false)
  const [lang, setLang] = useState<'en' | 'af'>('en')
  const [profile, setProfile] = useState<any>(null)
  const [membership, setMembership] = useState<any>(null)
  const [fees, setFees] = useState<any[]>([])
  const [bank, setBank] = useState<any>(null)
  const [coaches, setCoaches] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const [roleType, setRoleType] = useState<'Athlete' | 'Coach' | 'Management'>('Athlete')
  const [title, setTitle] = useState('Mr')
  const [initials, setInitials] = useState('')
  const [idType, setIdType] = useState('ID Book/Card')
  const [idNumber, setIdNumber] = useState('')
  const [dob, setDob] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female'>('Male')
  const [race, setRace] = useState('Coloured')
  const [occupation, setOccupation] = useState('')
  const [prevLicence, setPrevLicence] = useState('')
  const [resAddress, setResAddress] = useState('')
  const [resCode, setResCode] = useState('')
  const [postalAddress, setPostalAddress] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [medicalConditions, setMedicalConditions] = useState('')
  const [guardianName, setGuardianName] = useState('')
  const [guardianPhone, setGuardianPhone] = useState('')
  const [motherEmail, setMotherEmail] = useState('')
  const [fatherEmail, setFatherEmail] = useState('')
  const [coachId, setCoachId] = useState('')
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  const [indemnityAccepted, setIndemnityAccepted] = useState(false)
  const [signatureUrl, setSignatureUrl] = useState('')
  const [guardianSigUrl, setGuardianSigUrl] = useState('')
  const [idFile, setIdFile] = useState<File | null>(null)
  const [popFile, setPopFile] = useState<File | null>(null)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const [{ data: prof }, { data: mem }, { data: feeList }, { data: bankInfo }, { data: coachList }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('memberships').select('*').eq('athlete_id', user.id).eq('season_year', 2027).maybeSingle(),
      supabase.from('fee_structures').select('*').eq('season_year', 2027).eq('is_active', true),
      supabase.from('club_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('coaches').select('id, full_name, specialty').eq('active', true).order('full_name'),
    ])
    if (prof) {
      setProfile(prof); setIdNumber(prof.id_number || ''); setDob(prof.date_of_birth || '')
      if (prof.gender) setGender(prof.gender); if (prof.title) setTitle(prof.title)
      setInitials(prof.initials || (prof.first_name ? prof.first_name[0].toUpperCase() : ''))
      setEmergencyName(prof.emergency_contact_name || ''); setEmergencyPhone(prof.emergency_contact_phone || '')
    }
    setMembership(mem); setFees(feeList || []); setBank(bankInfo); setCoaches(coachList || []); setLoading(false)
  }

  const computedCategory = !dob ? 'senior' : new Date(dob).getFullYear() >= 2008 ? 'junior' : (2027 - new Date(dob).getFullYear() >= 35 ? 'masters' : 'senior')
  const selectedFee = fees.find((f) => f.category === computedCategory)
  const isJunior = computedCategory === 'junior' && roleType === 'Athlete'
  const isExempt = roleType === 'Coach' || roleType === 'Management'
  const finalAmountDue = isExempt ? 0 : (selectedFee ? Number(selectedFee.total_fee_zar) : 0)

  const toggleEvent = (ev: string) =>
    setSelectedEvents((prev) => (prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]))

  async function handleApplicationSubmit(e: React.FormEvent) {
    e.preventDefault(); setSubmitting(true); setError(null)
    if (isJunior && !idFile) { setError(lang === 'af' ? 'Juniors (gebore 2008+) moet ID of Geboortesertifikaat oplaai.' : 'Junior athletes (born 2008+) must upload ID or Birth Certificate.'); setSubmitting(false); return }
    if (!indemnityAccepted || !signatureUrl || (isJunior && !guardianSigUrl)) {
      setError(lang === 'af' ? 'Aanvaar asseblief die vrywaring en teken digitaal.' : 'Please accept the indemnity and provide your digital signature(s).')
      setSubmitting(false); return
    }
    try {
      const { error: profErr } = await supabase.from('profiles').update({
        title, initials: initials.trim().toUpperCase(), id_type: idType, id_number: idNumber.trim(),
        date_of_birth: dob, gender, race, occupation: occupation.trim(),
        residential_address: resAddress.trim(), residential_code: resCode.trim(),
        postal_address: (postalAddress || resAddress).trim(), postal_code: (postalCode || resCode).trim(),
        emergency_contact_name: emergencyName.trim(), emergency_contact_phone: emergencyPhone.trim(),
        medical_conditions: medicalConditions.trim(), preferred_language: lang,
        guardian_name: isJunior ? guardianName.trim() : null, guardian_phone: isJunior ? guardianPhone.trim() : null,
        mother_email: motherEmail.trim() || null, father_email: fatherEmail.trim() || null,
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
        athlete_id: profile.id, season_year: 2027, category: computedCategory, role_type: roleType,
        coach_id: coachId || null, club_events: selectedEvents, prev_licence_number: prevLicence.trim() || null,
        id_document_path: uploadedIdPath, indemnity_accepted: true, indemnity_signed_at: new Date().toISOString(),
        indemnity_signer_name: isJunior ? guardianName.trim() : `${profile.first_name} ${profile.last_name}`,
        signature_data_url: signatureUrl, guardian_signature_data_url: isJunior ? guardianSigUrl : null,
        signed_language: lang, eft_reference: eftRef,
        amount_due_zar: finalAmountDue,
        payment_status: isExempt ? 'verified' : 'pending_upload', licence_status: 'unassigned',
      })
      if (memErr) throw memErr
      setSuccessMsg(lang === 'af' ? '2027 Vorm digitaal geteken en ingedien!' : '2027 Bellville & ASA forms digitally signed and submitted!')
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
      await supabase.from('memberships').update({ pop_document_path: filePath, payment_status: 'pending_verification' }).eq('id', membership.id)
      setSuccessMsg('Proof of Payment uploaded!'); setPopFile(null); await loadData()
    } catch (err: any) { setError(err.message) } finally { setUploadingPop(false) }
  }

  async function handleSignOut() { await supabase.auth.signOut(); router.push('/'); router.refresh() }
  if (loading) return <div className="p-12 text-center text-slate-600">Loading Portal...</div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {profile?.first_name} {profile?.last_name}</h1>
          <p className="text-sm text-slate-600">2027 Bellville Athletics Club & ASA Permanent Licence Application</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-white border rounded-xl p-1 text-xs font-bold flex">
            <button type="button" onClick={() => setLang('en')} className={`px-2.5 py-1 rounded-lg ${lang === 'en' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>EN</button>
            <button type="button" onClick={() => setLang('af')} className={`px-2.5 py-1 rounded-lg ${lang === 'af' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>AF</button>
          </div>
          <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 text-sm bg-white border px-3.5 py-2 rounded-xl"><LogOut className="w-4 h-4" /> Sign Out</button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl mb-5 text-sm flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
      {successMsg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl mb-5 text-sm flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{successMsg}</div>}

      {membership ? (
        <div className="bg-white border rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex flex-wrap justify-between gap-2 border-b pb-4">
            <div><span className="text-xs font-bold uppercase text-amber-600">2027 {membership.category}</span><h2 className="text-lg font-bold">Application & Digital Form Complete</h2></div>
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
            <div className="bg-slate-50 border p-3.5 rounded-xl text-sm flex gap-2 items-center"><Clock className="w-4 h-4 text-amber-500 shrink-0" /><span>Your 2027 Bellville & ASA forms are digitally signed. Upload your EFT Proof of Payment below so Admin can issue your licence.</span></div>
          )}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-900 text-white p-5 rounded-xl text-sm space-y-1.5">
              <p className="font-bold text-amber-400 uppercase text-xs mb-2">Club EFT Banking Details</p>
              <p>Account Name: <strong>{bank?.account_name || 'Bellville Atletiekklub'}</strong></p>
              <p>Bank: <strong>{bank?.bank_name || 'ABSA Bank'}</strong> ({bank?.account_type || 'Current'})</p>
              <p>Account No: <strong className="font-mono">{bank?.account_number || '406 754 3471'}</strong></p>
              <p>Branch Code: <strong className="font-mono">{bank?.branch_code || '632005'}</strong></p>
              <p>Amount Due: <strong>R {Number(membership.amount_due_zar).toFixed(2)}</strong></p>
              <p className="pt-2 text-xs text-slate-400">Mandatory EFT Reference:</p>
              <span className="inline-block bg-amber-500 text-slate-950 font-mono font-bold px-2.5 py-1 rounded">{membership.eft_reference}</span>
            </div>
            <form onSubmit={handlePopUpload} className="border p-5 rounded-xl flex flex-col justify-between space-y-3">
              <div><h3 className="font-bold text-sm mb-1">Upload Proof of Payment (POP)</h3><p className="text-xs text-slate-600">{membership.pop_document_path ? 'POP uploaded. Upload a new file below to replace it.' : 'Attach your bank EFT confirmation PDF or screenshot.'}</p></div>
              <input type="file" accept=".pdf,image/*" required onChange={(e) => setPopFile(e.target.files?.[0] || null)} className="text-xs" />
              <button type="submit" disabled={uploadingPop || !popFile} className="w-full bg-slate-900 text-white font-semibold py-2 rounded-xl text-sm flex justify-center items-center gap-1.5"><Upload className="w-4 h-4" />{uploadingPop ? 'Uploading...' : 'Upload POP'}</button>
            </form>
          </div>
        </div>
      ) : (
        <form onSubmit={handleApplicationSubmit} className="bg-white border rounded-2xl p-6 space-y-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold">{lang === 'af' ? '2027 Registrasie & ASA Lisensievorm' : '2027 Club Registration & ASA Permanent Licence Form'}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{lang === 'af' ? 'Voltooi en teken elektronies — geen aflaai of skandering nodig nie.' : 'Complete and sign electronically — no PDF download or scanning required.'}</p>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">{lang === "af" ? "Registrasie Rol:" : "Registering As:"}</label>
            <div className="grid grid-cols-3 gap-2">
              {(["Athlete", "Coach", "Management"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleType(r)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                    roleType === r ? "bg-slate-900 text-amber-400 border-slate-900" : "bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {r === "Athlete" ? (lang === "af" ? "Atleet" : "Athlete") : r === "Coach" ? (lang === "af" ? "Afrigter (R0)" : "Coach (R0)") : (lang === "af" ? "Bestuur (R0)" : "Management (R0)")}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Titel' : 'Title'}</label><select value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option>Mr</option><option>Ms</option><option>Mrs</option><option>Dr</option></select></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Voorletters' : 'Initials'}</label><input required value={initials} onChange={(e) => setInitials(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Geboortedatum' : 'Date of Birth'}</label><input type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Geslag' : 'Gender'}</label><select value={gender} onChange={(e) => setGender(e.target.value as 'Male' | 'Female')} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option value="Male">{lang === 'af' ? 'Manlik' : 'Male'}</option><option value="Female">{lang === 'af' ? 'Vroulik' : 'Female'}</option></select></div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'ID Tipe' : 'ID Document Type'}</label><select value={idType} onChange={(e) => setIdType(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option>ID Book/Card</option><option>Birth Certificate</option><option>Passport</option><option>Refugee Permit</option></select></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'ID / Paspoort Nommer' : 'ID / Passport Number'}</label><input required value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Demografie (ASA/SRSA)' : 'Demographics (ASA/SRSA)'}</label><select value={race} onChange={(e) => setRace(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white"><option>Black</option><option>Coloured</option><option>Indian</option><option>White</option><option>Other</option></select></div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Beroep / Skool' : 'Occupation / School'}</label><input required value={occupation} onChange={(e) => setOccupation(e.target.value)} placeholder="Student / Engineer" className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? '2026 Lisensienommer' : '2026 Licence No'}</label><input value={prevLicence} onChange={(e) => setPrevLicence(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div>
              <label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Afrigter' : 'Training Coach'}</label>
              <select required value={coachId} onChange={(e) => setCoachId(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm bg-white">
                <option value="">{lang === 'af' ? 'Kies Afrigter...' : 'Select Coach...'}</option>
                {coaches.map((c) => <option key={c.id} value={c.id}>{c.full_name} ({c.specialty})</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2"><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Huis-adres (Domicilium)' : 'Residential Address (Domicilium)'}</label><input required value={resAddress} onChange={(e) => setResAddress(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
            <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Poskode' : 'Postal Code'}</label><input required value={resCode} onChange={(e) => setResCode(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">{lang === 'af' ? 'Items waarin afrigting verlang word:' : 'Track & Field Events:'}</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BELLVILLE_EVENTS.map((ev) => (
                <label key={ev} className="flex items-center gap-2 text-xs bg-slate-50 border px-2.5 py-1.5 rounded-lg cursor-pointer">
                  <input type="checkbox" checked={selectedEvents.includes(ev)} onChange={() => toggleEvent(ev)} />
                  <span>{ev}</span>
                </label>
              ))}
            </div>
          </div>

          {dob && (isExempt ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-xl flex justify-between items-center text-sm">
              <span><strong>Bellville {roleType}</strong> — Club &amp; Licence Fee Exempt</span>
              <span className="font-extrabold">R 0.00</span>
            </div>
          ) : selectedFee && (
            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex justify-between items-center text-sm">
              <span><strong>{selectedFee.label}</strong> (R320 Club + R{Number(selectedFee.wpa_licence_fee_zar)} ASA)</span>
              <span className="font-extrabold">R {Number(selectedFee.total_fee_zar).toFixed(2)}</span>
            </div>
          ))}

          {isJunior && (
            <div className="bg-slate-50 border p-4 rounded-xl space-y-3">
              <p className="font-bold text-xs uppercase text-slate-700">{lang === 'af' ? 'Minderjarige / Junior Besonderhede (Gebore 2008+)' : 'Minor / Junior Athlete Details (Born 2008+)'}</p>
              <div className="grid md:grid-cols-2 gap-3">
                <input required placeholder={lang === 'af' ? 'Ouer / Wettige Voog Naam' : 'Parent / Legal Guardian Full Name'} value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
                <input required type="tel" placeholder={lang === 'af' ? 'Ouer / Voog Sel No' : 'Parent / Legal Guardian Phone'} value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
                <input type="email" placeholder={lang === 'af' ? 'E-pos (Ma) - Opsioneel' : 'Mother Email (Optional)'} value={motherEmail} onChange={(e) => setMotherEmail(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
                <input type="email" placeholder={lang === 'af' ? 'E-pos (Pa) - Opsioneel' : 'Father Email (Optional)'} value={fatherEmail} onChange={(e) => setFatherEmail(e.target.value)} className="px-3 py-2 border rounded-xl text-sm bg-white" />
              </div>
              <div><label className="block text-xs font-medium mb-1">{lang === 'af' ? 'Laai ID of Geboortesertifikaat op' : 'Upload ID Document or Birth Certificate'}</label><input type="file" accept=".pdf,image/*" required onChange={(e) => setIdFile(e.target.files?.[0] || null)} className="text-xs" /></div>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-3">
            <input required placeholder={lang === 'af' ? 'Naasbestaande / Noodkontak' : 'Next of Kin / Emergency Name'} value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
            <input required type="tel" placeholder={lang === 'af' ? 'Noodkontak Tel' : 'Next of Kin Phone'} value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
            <input placeholder={lang === 'af' ? 'Mediese Toestande' : 'Medical Conditions'} value={medicalConditions} onChange={(e) => setMedicalConditions(e.target.value)} className="px-3 py-2 border rounded-xl text-sm" />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border">
            <input type="checkbox" checked={indemnityAccepted} onChange={(e) => setIndemnityAccepted(e.target.checked)} className="mt-0.5" />
            <span>{lang === 'af' ? 'Ek onderneem om te hou by die reëls van Bellville Atletiekklub, WPA, ASA en World Athletics, en vrywaar die klub teen enige besering, verlies of skade.' : 'I declare that I am a bona fide athlete, undertake to abide by the rules of Bellville Athletics Club, WPA, ASA, and World Athletics, and indemnify the club and ASA against any injury, loss, or damage.'}</span>
          </label>

          <div className="grid md:grid-cols-2 gap-4">
            <SignaturePad label={lang === 'af' ? 'Handtekening van Atleet' : 'Signature of Applicant'} onChange={setSignatureUrl} />
            {isJunior && <SignaturePad label={lang === 'af' ? 'Handtekening van Ouer / Wettige Voog' : 'Signature of Parent / Legal Guardian'} onChange={setGuardianSigUrl} />}
          </div>

          <button type="submit" disabled={submitting} className="w-full bg-amber-500 text-slate-950 font-bold py-3 rounded-xl">{submitting ? 'Submitting...' : (lang === 'af' ? 'Teken & Dien 2027 Vorm In' : 'Sign & Submit 2027 Registration & ASA Form')}</button>
        </form>
      )}
    </div>
  )
}
