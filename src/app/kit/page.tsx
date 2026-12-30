'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'
import { ShoppingBag, Upload, CheckCircle2, AlertCircle } from 'lucide-react'

export default function ClubKitPage() {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [items, setItems] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [bank, setBank] = useState<any>(null)
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({})
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [popFiles, setPopFiles] = useState<Record<string, File | null>>({})
  const [orderingId, setOrderingId] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => { loadKitData() }, [])

  async function loadKitData() {
    const { data: { user: u } } = await supabase.auth.getUser()
    setUser(u)
    const [{ data: kitList }, { data: bankInfo }] = await Promise.all([
      supabase.from('kit_items').select('*').order('name'),
      supabase.from('club_settings').select('*').eq('id', 1).maybeSingle(),
    ])
    setItems(kitList || [])
    setBank(bankInfo)
    const defaults: Record<string, string> = {}
    const qtys: Record<string, number> = {}
    kitList?.forEach((it) => { defaults[it.id] = it.sizes?.[0] || 'M'; qtys[it.id] = 1 })
    setSelectedSizes((prev) => ({ ...defaults, ...prev }))
    setQuantities((prev) => ({ ...qtys, ...prev }))

    if (u) {
      const [{ data: prof }, { data: myOrders }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', u.id).single(),
        supabase.from('kit_orders').select('*, kit_items(name)').eq('athlete_id', u.id).order('created_at', { ascending: false }),
      ])
      setProfile(prof); setOrders(myOrders || [])
    }
  }

  async function placeOrder(item: any) {
    if (!user) return
    setOrderingId(item.id); setErr(null); setMsg(null)
    const size = selectedSizes[item.id] || item.sizes?.[0] || 'M'
    const qty = Math.max(1, quantities[item.id] || 1)
    const total = Number(item.price_zar) * qty
    const surname = (profile?.last_name || 'ATHLETE').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 7)
    const ref = `BACKIT-${surname}-${Math.floor(1000 + Math.random() * 9000)}`

    const { error } = await supabase.from('kit_orders').insert({
      athlete_id: user.id, kit_item_id: item.id, size, quantity: qty, total_zar: total, eft_reference: ref, status: 'pending_payment',
    })
    if (error) setErr(error.message)
    else { setMsg(`Order placed! Use EFT Reference ${ref} and upload your POP below.`); await loadKitData() }
    setOrderingId(null)
  }

  async function cancelOrder(orderId: string) {
    if (!confirm("Cancel and delete this pending kit order?")) return
    const { error } = await supabase.from("kit_orders").delete().eq("id", orderId)
    if (error) setErr(error.message)
    else { setMsg("Pending order removed."); await loadKitData() }
  }

  async function uploadOrderPop(orderId: string) {
    const file = popFiles[orderId]
    if (!file || !user) return
    setUploadingId(orderId); setErr(null)
    const path = `${user.id}/kit-pop-${Date.now()}.${file.name.split('.').pop()}`
    const { error: upErr } = await supabase.storage.from('eft-pops').upload(path, file)
    if (upErr) { setErr(upErr.message); setUploadingId(null); return }
    await supabase.from('kit_orders').update({ pop_document_path: path, status: 'pending_verification' }).eq('id', orderId)
    setMsg('Proof of Payment uploaded! Club admin will confirm your kit order.'); setUploadingId(null); await loadKitData()
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ShoppingBag className="w-7 h-7 text-amber-500" /> Official Club Kit & Gear
        </h1>
        <p className="text-slate-600 mt-1">Order official Bellville Athletics Club competition vests, ladies vests/crop tops, and tracksuits.</p>
        <p className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 inline-block px-3.5 py-1.5 rounded-xl mt-3">For clothing enquiries contact Adri Jordaan at 083 639 0071</p>
      </div>

      {err && <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-sm flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{err}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-sm flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{msg}</div>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-white border rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between space-y-4">
            <div>
              {item.image_url && (
                <div className="h-44 w-full bg-white border-b flex items-center justify-center p-3">
                  <img src={item.image_url} alt={item.name} className="max-h-full max-w-full object-contain" />
                </div>
              )}
              <div className="px-6 pt-4">
              <div className="flex justify-between items-start gap-2">
                <h2 className="font-bold text-lg">{item.name}</h2>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${item.in_stock ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                  {item.in_stock ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2">{item.description}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-4">R {Number(item.price_zar).toFixed(2)}</p>
              </div>
            </div>

            {user ? (
              <div className="space-y-3 px-6 pb-6 pt-3 border-t">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium mb-1">Size</label>
                    <select value={selectedSizes[item.id] || ''} onChange={(e) => setSelectedSizes({ ...selectedSizes, [item.id]: e.target.value })} className="w-full px-2.5 py-1.5 border rounded-xl text-sm bg-white">
                      {(item.sizes || []).map((s: string) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Qty</label>
                    <input type="number" min={1} max={10} value={quantities[item.id] || 1} onChange={(e) => setQuantities({ ...quantities, [item.id]: Number(e.target.value) })} className="w-full px-2.5 py-1.5 border rounded-xl text-sm" />
                  </div>
                </div>
                <button disabled={!item.in_stock || orderingId === item.id} onClick={() => placeOrder(item)} className="w-full bg-amber-500 disabled:bg-slate-200 text-slate-950 font-bold py-2.5 rounded-xl text-sm">
                  {orderingId === item.id ? 'Placing Order...' : 'Order Gear'}
                </button>
              </div>
            ) : (
              <div className="px-6 pb-6"><Link href="/login" className="block text-center bg-slate-900 text-white font-semibold py-2.5 rounded-xl text-sm">
                Sign In to Order Kit
              </Link></div>
            )}
          </div>
        ))}
      </div>

      {user && orders.length > 0 && (
        <div className="bg-white border rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
            <h2 className="text-lg font-bold">My Kit Orders & EFT Payment</h2>
            <p className="text-xs text-slate-600">
              ABSA Bank • Acc: <strong className="font-mono">{bank?.account_number || '406 754 3471'}</strong> • Branch: <strong className="font-mono">{bank?.branch_code || '632005'}</strong>
            </p>
          </div>
          <div className="divide-y">
            {orders.map((o) => (
              <div key={o.id} className="py-4 flex flex-wrap items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-bold">{o.kit_items?.name} — Size {o.size} (x{o.quantity})</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">Ref: {o.eft_reference} • Total: R {Number(o.total_zar).toFixed(2)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-slate-100">{o.status.replace('_', ' ')}</span>
                  {o.status === "pending_payment" && (
                    <button onClick={() => cancelOrder(o.id)} className="text-xs font-semibold text-red-600 hover:text-red-800 px-2 py-1 rounded-lg border border-red-200 hover:bg-red-50">
                      Delete
                    </button>
                  )}
                  <input type="file" accept=".pdf,image/*" onChange={(e) => setPopFiles({ ...popFiles, [o.id]: e.target.files?.[0] || null })} className="text-xs max-w-[180px]" />
                  <button disabled={!popFiles[o.id] || uploadingId === o.id} onClick={() => uploadOrderPop(o.id)} className="bg-slate-900 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" /> {uploadingId === o.id ? 'Uploading...' : 'Upload POP'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
