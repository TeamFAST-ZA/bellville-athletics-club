import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { MapPin, Clock, Award, ArrowRight } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: fees } = await supabase.from('fee_structures').select('*').eq('season_year', 2027).eq('is_active', true).order('wpa_licence_fee_zar')

  return (
    <div className="min-h-screen">
      <section className="bg-slate-950 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"><Award className="w-4 h-4" /> WPA, ASA & World Athletics Affiliated</p>
            <h1 className="text-4xl font-extrabold mb-4">Bellville Athletics Club <span className="text-amber-400">Track & Field</span></h1>
            <p className="text-slate-300 mb-6">Register online for 2027 membership and your official ASA/WPA permanent licence.</p>
            <div className="flex gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 font-bold px-5 py-3 rounded-xl">Register 2027 <ArrowRight className="w-4 h-4" /></Link>
              <Link href="/login" className="bg-slate-800 text-white font-semibold px-5 py-3 rounded-xl">Member Login</Link>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-sm text-slate-300">
            <div className="flex gap-3"><MapPin className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Bellville Athletics Stadium</p><p>Carl Cronje Drive, Bellville, Cape Town</p></div></div>
            <div className="flex gap-3"><Clock className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Training Times</p><p>Monday – Friday, 16:00 to 19:00</p></div></div>
          </div>
        </div>
      </section>

      <section id="fees" className="py-14 px-4 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">2027 Membership & ASA/WPA Licensing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {fees?.map((fee) => (
            <div key={fee.id} className="border rounded-2xl p-6 bg-white shadow-sm flex flex-col justify-between">
              <div>
                <span className="uppercase text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">{fee.category}</span>
                <h3 className="font-bold mt-2">{fee.label}</h3>
                <p className="text-sm text-slate-600 mt-3">WPA Licence: <strong>R {Number(fee.wpa_licence_fee_zar).toFixed(2)}</strong></p>
                <p className="text-sm text-slate-600">Club Fee: <strong>{Number(fee.club_fee_zar) > 0 ? `R ${Number(fee.club_fee_zar).toFixed(2)}` : 'TBC'}</strong></p>
                <p className="text-base font-bold mt-2 pt-2 border-t">Total: R {Number(fee.total_fee_zar).toFixed(2)}</p>
              </div>
              <Link href="/register" className="mt-5 block text-center bg-slate-900 text-white font-semibold py-2 rounded-xl text-sm">Apply Now</Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
