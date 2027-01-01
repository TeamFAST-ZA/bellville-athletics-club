'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Newspaper, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react'

export default function NewsEditorPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [articles, setArticles] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [body, setBody] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => { init() }, [])

  async function init() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!prof || (prof.role !== 'news_editor' && prof.role !== 'admin')) {
      router.push('/portal'); return
    }
    setUserId(user.id)
    await loadArticles()
    setLoading(false)
  }

  async function loadArticles() {
    const { data } = await supabase.from('club_news').select('*').order('created_at', { ascending: false })
    setArticles(data || [])
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setErr(null); setMsg(null)
    try {
      let image_url = '/gallery/slide-1.png'
      if (photo) {
        const path = `article-${Date.now()}.${photo.name.split('.').pop()}`
        const { error: upErr } = await supabase.storage.from('news-images').upload(path, photo)
        if (upErr) throw upErr
        const { data: pub } = supabase.storage.from('news-images').getPublicUrl(path)
        image_url = pub.publicUrl
      }
      const { error } = await supabase.from('club_news').insert({
        title: title.trim(), summary: summary.trim(), body: body.trim(), image_url, author_id: userId, published: true,
      })
      if (error) throw error
      setTitle(''); setSummary(''); setBody(''); setPhoto(null)
      setMsg('Article published to the homepage Latest Athletics News carousel!')
      await loadArticles()
    } catch (e: any) { setErr(e.message) } finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this club news article?')) return
    await supabase.from('club_news').delete().eq('id', id)
    setMsg('Article removed.'); await loadArticles()
  }

  if (loading) return <div className="p-12 text-center text-slate-600">Loading News Editor...</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Newspaper className="w-6 h-6 text-amber-500" /> Bellville Club News Publisher
        </h1>
        <p className="text-sm text-slate-600 mt-1">Write and publish Bellville Athletics Club news stories directly to the homepage news feed.</p>
      </div>

      {err && <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-sm flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{err}</div>}
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-sm flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{msg}</div>}

      <div className="grid md:grid-cols-5 gap-6">
        <form onSubmit={handlePublish} className="md:col-span-2 bg-white border rounded-2xl p-5 space-y-3 h-fit shadow-sm">
          <h2 className="font-bold text-base">Write New Club Story</h2>
          <input required placeholder="Headline" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <textarea required rows={2} placeholder="Short Summary (shown on carousel card)" value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <textarea rows={5} placeholder="Full Article Story..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full px-3 py-2 border rounded-xl text-sm" />
          <div>
            <label className="block text-xs font-medium mb-1">Article Photo</label>
            <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] || null)} className="text-xs" />
          </div>
          <button type="submit" disabled={saving} className="w-full bg-slate-950 text-amber-400 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> {saving ? 'Publishing...' : 'Publish Article'}
          </button>
        </form>

        <div className="md:col-span-3 space-y-3">
          <h2 className="font-bold text-base">Published Club Articles ({articles.length})</h2>
          {articles.length === 0 ? (
            <div className="bg-white border rounded-2xl p-8 text-center text-sm text-slate-500">No club articles published yet.</div>
          ) : articles.map((a) => (
            <div key={a.id} className="bg-white border rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                {a.image_url && <img src={a.image_url} alt={a.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border" />}
                <div>
                  <p className="font-bold text-sm text-slate-900">{a.title}</p>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{a.summary}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{new Date(a.created_at).toLocaleDateString('en-ZA')}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(a.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg shrink-0" title="Delete Article">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
