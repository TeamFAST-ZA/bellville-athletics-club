'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Trash2, Eye, CheckCircle, PackageCheck } from 'lucide-react'

export default function AdminKitManager() {
  const supabase = createClient()
  const [items, setItems] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [price, setPrice] = useState('')
  const [sizesStr, setSizesStr] = useState('11-12Y, 13-14Y, XS, S, M, L, XL')
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => { loadKit() }, [])

  async function loadKit() {
    const [{ data: i }, { data: o }] = await Promise.all([
      supabase.from('kit_items').select('*').order('name'),
      supabase.from('kit_orders').select('*, profiles:athlete_id(first_name, last_name, phone), kit_items(name)').order('created_at', { ascending: false }),
    ])
    setItems(i || []); setOrders(o || [])
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault()
    const sizes = sizesStr.split(',').map((s) => s.trim()).filter(Boolean)
    await supabase.from('kit_items').insert({
      name: name.trim(), description: desc.trim(), price_zar: Number(price), sizes, in_stock: true,
    })
    setName(''); setDesc(''); setPrice(''); setMsg('Kit item added!'); loadKit()
  }

  async function toggleStock(id: string, current: boolean) {
    await supabase.from('kit_items').update({ in_stock: !current }).eq('id', id)
    setMsg('Stock status updated.'); loadKit()
  }

  async function deleteItem(id: string) {
    await supabase.from('kit_items').delete().eq('id', id)
    setMsg('Kit item deleted.'); loadKit()
  }

  async function updateOrderStatus(id: string, status: string) {
    await supabase.from('kit_orders').update({ status }).eq('id', id)
    setMsg(`Order marked as ${status}.`); loadKit()
  }

  async function viewPop(path: string) {
    const { data, error } = await supabase.storage.from('eft-pops').createSignedUrl(path, 300)
    if (error || !data?.signedUrl) { alert('Unable to open POP.'); return }
    window.open(data.signedUrl, '_blank')
  }

  return (
    <div className="space-y-8">
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs">{msg}</div>}

      <div className="bg-white border rounded-2xl overflow-x-auto shadow-sm">
        <div className="p-4 border-b"><h3 className="font-bold text-base">Incoming Club Kit Orders ({orders.length})</h3></div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900 text-white text-xs uppercase">
            <tr><th className="p-3.5">Athlete</th><th className="p-3.5">Gear & Size</th><th className="p-3.5">EFT Ref & POP</th><th className="p-3.5">Status</th></tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5"><p className="font-bold">{o.profiles?.first_name} {o.profiles?.last_name}</p><p className="text-xs text-slate-500">{o.profiles?.phone}</p></td>
                <td className="p-3.5"><p className="font-semibold">{o.kit_items?.name}</p><p className="text-xs text-slate-500">Size: <strong>{o.size}</strong> • Qty: {o.quantity}</p></td>
                <td className="p-3.5 space-y-1">
                  <p className="font-mono text-xs font-bold">{o.eft_reference} (R {Number(o.total_zar).toFixed(2)})</p>
                  {o.pop_document_path && <button onClick={() => viewPop(o.pop_document_path)} className="text-xs text-blue-600 underline flex items-center gap-1"><Eye className="w-3 h-3" /> View POP</button>}
                </td>
                <td className="p-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 capitalize font-medium">{o.status.replace('_', ' ')}</span>
                    <button onClick={() => updateOrderStatus(o.id, 'paid')} className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-semibold"><CheckCircle className="w-3 h-3 inline" /> Paid</button>
                    <button onClick={() => updateOrderStatus(o.id, 'collected')} className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-semibold"><PackageCheck className="w-3 h-3 inline" /> Collected</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <form onSubmit={addItem} className="bg-white border rounded-2xl p-5 space-y-3 h-fit">
          <h3 className="font-bold text-sm">Add Club Gear Item</h3>
          <input required placeholder="Item Name (e.g. Club Hoodie)" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <input required type="number" step="0.01" placeholder="Price (R / ZAR)" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <input required placeholder="Sizes (comma separated)" value={sizesStr} onChange={(e) => setSizesStr(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <textarea placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Add Gear Item</button>
        </form>
        <div className="md:col-span-2 space-y-2.5">
          {items.map((it) => (
            <div key={it.id} className="bg-white border rounded-xl p-4 flex justify-between items-center gap-3">
              <div>
                <p className="font-bold text-sm">{it.name} — <span className="text-amber-700">R {Number(it.price_zar).toFixed(2)}</span></p>
                <p className="text-xs text-slate-500">Sizes: {(it.sizes || []).join(', ')}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => toggleStock(it.id, it.in_stock)} className={`text-xs px-2.5 py-1 rounded-lg font-bold ${it.in_stock ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                  {it.in_stock ? 'In Stock' : 'Out of Stock'}
                </button>
                <button onClick={() => deleteItem(it.id)} className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
