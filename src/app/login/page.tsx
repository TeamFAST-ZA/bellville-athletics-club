'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError(err.message); setLoading(false); return }
    if (data.user) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
      router.refresh()
      router.push(profile?.role === 'admin' ? '/admin' : profile?.role === 'coach' ? '/coach' : profile?.role === 'news_editor' ? '/news-editor' : '/portal')
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border shadow-sm">
        <h1 className="text-2xl font-bold mb-2">Member Sign In</h1>
        <p className="text-sm text-slate-600 mb-6">Access your Bellville Athletics Club portal.</p>
        {error && <div className="bg-red-50 text-red-700 text-sm p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          <button type="submit" disabled={loading} className="w-full bg-amber-500 text-slate-950 font-bold py-2.5 rounded-xl">{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <p className="text-center text-sm text-slate-600 mt-6">New athlete? <Link href="/register" className="text-amber-600 font-semibold">Register for 2027</Link></p>
      </div>
    </div>
  )
}
