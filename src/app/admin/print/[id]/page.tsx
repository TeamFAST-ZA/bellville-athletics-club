'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Printer } from 'lucide-react'

export default function PrintFormsPage() {
  const { id } = useParams<{ id: string }>()
  const supabase = createClient()
  const [m, setM] = useState<any>(null)

  useEffect(() => {
    supabase
      .from('memberships')
      .select('*, profiles:athlete_id(*), coaches:coach_id(full_name)')
      .eq('id', id)
      .single()
      .then(({ data }) => setM(data))
  }, [id])

  if (!m) return <div className="p-10 text-center text-sm">Loading official 2027 forms...</div>
  const p = m.profiles || {}
  const signedDate = m.indemnity_signed_at ? new Date(m.indemnity_signed_at).toLocaleDateString('en-ZA') : ''

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white text-slate-900 print:p-0">
      <div className="flex justify-between items-center mb-6 print:hidden bg-slate-100 p-4 rounded-xl border">
        <p className="text-sm font-semibold">Official 2027 ASA Permanent Licence & Bellville Registration Forms</p>
        <button onClick={() => window.print()} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
          <Printer className="w-4 h-4 text-amber-400" /> Print / Save as PDF for WPA
        </button>
      </div>

      {/* PAGE 1: 2027 ASA PERMANENT LICENCE APPLICATION FORM */}
      <div className="border-2 border-slate-900 p-6 space-y-4 text-xs">
        <div className="bg-slate-950 text-white p-4 flex items-center justify-between">
          <img src="/logos/asa.jpg" alt="ASA" className="h-12 bg-white p-1 rounded" />
          <div className="text-right">
            <h1 className="text-lg font-extrabold tracking-wide">2027 ASA PERMANENT LICENCE APPLICATION FORM</h1>
            <p className="text-[10px] text-slate-300">Electronically signed & aligned with ASA licence registration system</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border p-2.5">
          <p><strong>Role:</strong> [X] {m.role_type || "Athlete"}</p>
          <p><strong>Discipline:</strong> [X] Track & Field</p>
          <p><strong>Demographics (SRSA):</strong> {p.race || 'N/A'}</p>
          <p><strong>Age Category:</strong> {m.category.toUpperCase()}</p>
          <p><strong>Gender:</strong> {p.gender}</p>
          <p><strong>Date of Birth:</strong> {p.date_of_birth}</p>
          <p><strong>Title & Initials:</strong> {p.title} {p.initials}</p>
          <p><strong>Surname & First Name:</strong> {p.last_name}, {p.first_name}</p>
          <p><strong>ID Type:</strong> {p.id_type || 'ID Book/Card'}</p>
          <p><strong>ID / Passport Number:</strong> {p.id_number}</p>
          <p><strong>ASA Province:</strong> Western Province Athletics (WPA)</p>
          <p><strong>Club Name:</strong> Bellville Athletics Club</p>
          <p><strong>2026 Licence No:</strong> {m.prev_licence_number || 'New / N/A'}</p>
          <p><strong>2027 Licence No:</strong> {m.asa_licence_number || 'Pending Allocation'}</p>
        </div>

        <div className="border p-2.5 space-y-1">
          <p><strong>Residential Address (Domicilium):</strong> {p.residential_address} ({p.residential_code})</p>
          <p><strong>Postal Address:</strong> {p.postal_address || p.residential_address} ({p.postal_code || p.residential_code})</p>
          <p><strong>Tel / Cell:</strong> {p.phone} &nbsp;|&nbsp; <strong>Email:</strong> {p.email} &nbsp;|&nbsp; <strong>Occupation:</strong> {p.occupation}</p>
          <p><strong>Next of Kin:</strong> {p.emergency_contact_name} &nbsp;|&nbsp; <strong>Tel:</strong> {p.emergency_contact_phone}</p>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-700 border p-2.5 bg-slate-50">
          <strong>DECLARATION:</strong> I declare that I am a bona fide athlete. I confirm that all information provided on this application is true and correct, abide by the ASA Constitution and rules, participate at my own risk, and indemnify ASA, WPA, and Bellville Athletics Club against any injury, loss, or damage.
        </p>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="border p-2.5">
            <p className="font-bold mb-1">Signature Applicant ({signedDate}):</p>
            {m.signature_data_url && <img src={m.signature_data_url} alt="Applicant Signature" className="h-14 object-contain" />}
          </div>
          <div className="border p-2.5">
            <p className="font-bold mb-1">Signature Parent/Guardian (Under 18):</p>
            {m.guardian_signature_data_url ? <img src={m.guardian_signature_data_url} alt="Guardian Signature" className="h-14 object-contain" /> : <p className="text-slate-400 pt-4">N/A (Adult)</p>}
          </div>
        </div>
      </div>

      {/* PAGE 2: BELLVILLE ATHLETICS CLUB 2027 REGISTRATION & INDEMNITY */}
      <div className="border-2 border-slate-900 p-6 space-y-3 text-xs mt-8 print:break-before-page">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-3">
            <img src="/logos/crest.png" alt="Bellville AC" className="h-12" />
            <div>
              <h2 className="text-base font-extrabold">BELLVILLE ATHLETICS CLUB – 2027 REGISTRATION</h2>
              <p className="text-[11px] text-slate-600">ABSA Bank • Acc: 406 754 3471 • Branch: 632005</p>
            </div>
          </div>
          <span className="font-mono font-bold bg-slate-100 px-2.5 py-1 border">{m.eft_reference}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 border p-2.5">
          <p><strong>Athlete:</strong> {p.first_name} {p.last_name}</p>
          <p><strong>Coach:</strong> {m.coaches?.full_name || 'Unassigned'}</p>
          <p className="col-span-2"><strong>Events:</strong> {(m.club_events || []).join(', ') || 'Track & Field'}</p>
          <p><strong>Guardian (If Minor):</strong> {p.guardian_name || 'N/A'} ({p.guardian_phone || '-'})</p>
          <p><strong>Medical Notes:</strong> {p.medical_conditions || 'None'}</p>
          <p><strong>Fee Payable:</strong> R {Number(m.amount_due_zar).toFixed(2)} (R320 Club + R{m.category === 'junior' ? '80' : '200'} ASA)</p>
          <p><strong>Payment Status:</strong> {m.payment_status.toUpperCase()}</p>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-700 border p-2.5 bg-slate-50">
          <strong>INDEMNITY / VRYWARING:</strong> I accept the risks associated with training and using Bellville Athletics Stadium and indemnify Bellville Athletics Club and persons connected therewith against any injury, loss, or damage, and accept financial responsibility for any malicious damage to club equipment.
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="border p-2.5">
            <p className="font-bold">Digital Signature ({m.indemnity_signer_name}):</p>
            {(m.guardian_signature_data_url || m.signature_data_url) && (
              <img src={m.guardian_signature_data_url || m.signature_data_url} alt="Signature" className="h-14 object-contain mt-1" />
            )}
          </div>
          <div className="border p-2.5 space-y-1">
            <p className="font-bold">OFFICE USE ONLY</p>
            <p>POP Received: {m.pop_document_path ? 'YES' : 'NO'}</p>
            <p>2027 ASA Licence No: <strong>{m.asa_licence_number || '_____________'}</strong></p>
            <p>Date Signed: {signedDate}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
