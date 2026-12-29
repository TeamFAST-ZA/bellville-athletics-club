'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Landmark, Check } from 'lucide-react'

export default function AdminBankSettings() {
  const supabase = createClient()
  const [accountName, setAccountName] = useState('Bellville Athletics Club')
  const [bankName, setBankName] = useState('ABSA Bank')
  const [accountType, setAccountType] = useState('Current / Cheque Account')
  const [accountNumber, setAccountNumber] = useState('')
  const [branchCode, setBranchCode] = useState('632005')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('club_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      if (data) {
        setAccountName(data.account_name)
        setBankName(data.bank_name)
        setAccountType(data.account_type)
        setAccountNumber(data.account_number)
        setBranchCode(data.branch_code)
      }
    })
  }, [])

  async function saveBank(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('club_settings').update({
      account_name: accountName.trim(),
      bank_name: bankName.trim(),
      account_type: accountType.trim(),
      account_number: accountNumber.trim(),
      branch_code: branchCode.trim(),
      updated_at: new Date().toISOString(),
    }).eq('id', 1)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <form onSubmit={saveBank} className="bg-white border rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base flex items-center gap-2"><Landmark className="w-5 h-5 text-amber-500" /> Club EFT Banking Details (Shown on Athlete Portal)</h3>
        {saved && <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Saved</span>}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div><label className="block text-xs font-medium mb-1">Account Name</label><input required value={accountName} onChange={(e) => setAccountName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
        <div><label className="block text-xs font-medium mb-1">Bank</label><input required value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
        <div><label className="block text-xs font-medium mb-1">Account Type</label><input required value={accountType} onChange={(e) => setAccountType(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" /></div>
        <div><label className="block text-xs font-medium mb-1">Account Number</label><input required value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm font-mono" /></div>
        <div><label className="block text-xs font-medium mb-1">Branch Code</label><input required value={branchCode} onChange={(e) => setBranchCode(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm font-mono" /></div>
      </div>
      <button type="submit" disabled={saving} className="bg-slate-900 text-white font-semibold px-5 py-2 rounded-xl text-sm">{saving ? 'Saving...' : 'Save Banking Details'}</button>
    </form>
  )
}
