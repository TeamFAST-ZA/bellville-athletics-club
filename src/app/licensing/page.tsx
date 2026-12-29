import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { Award } from 'lucide-react'

export default async function LicensingPage() {
  const supabase = await createClient()
  const { data: fees } = await supabase
    .from('fee_structures')
    .select('*')
    .eq('season_year', 2027)
    .eq('is_active', true)
    .order('wpa_licence_fee_zar')

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
        <Award className="w-7 h-7 text-amber-500" /> 2027 Membership & ASA/WPA Licensing
      </h1>
      <p className="text-slate-600 mb-8">
        Register online, pay via EFT using your auto-generated reference, and upload your Proof of Payment in the Athlete Portal.
      </p>

      <div className="grid md:grid-cols-3 gap-6">
        {fees?.map((fee) => (
          <div key={fee.id} className="border rounded-2xl p-6 bg-white shadow-sm flex flex-col justify-between">
            <div>
              <span className="uppercase text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded">
                {fee.category}
              </span>
              <h2 className="font-bold text-lg mt-3">{fee.label}</h2>
              <p className="text-sm text-slate-600 mt-4">
                WPA Licence: <strong>R {Number(fee.wpa_licence_fee_zar).toFixed(2)}</strong>
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Club Fee: <strong>{Number(fee.club_fee_zar) > 0 ? `R ${Number(fee.club_fee_zar).toFixed(2)}` : 'TBC'}</strong>
              </p>
              <p className="text-base font-bold mt-3 pt-3 border-t">
                Total: R {Number(fee.total_fee_zar).toFixed(2)}
              </p>
            </div>
            <Link href="/register" className="mt-6 block text-center bg-slate-900 text-white font-semibold py-2.5 rounded-xl text-sm hover:bg-slate-800 transition">
              Apply Now
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
