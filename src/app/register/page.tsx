'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
        },
      },
    })
    if (err) { setError(err.message); setLoading(false); return }
    if (data.session) {
      router.refresh()
      router.push('/portal')
    } else {
      setError('Account created! Please check your email or sign in below.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl border shadow-sm">
        <h1 className="text-2xl font-bold mb-2">Athlete Registration</h1>
        <p className="text-sm text-slate-600 mb-6">Step 1: Create your 2027 athlete or parent account.</p>
        {error && <div className="bg-amber-50 text-amber-800 border border-amber-200 text-sm p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <input type="text" required placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
            <input type="text" required placeholder="Surname" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          </div>
          <input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          <input type="tel" required placeholder="Mobile Number (e.g. 082 000 0000)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          <input type="password" required minLength={6} placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3.5 py-2.5 border rounded-xl text-sm" />
          <button type="submit" disabled={loading} className="w-full bg-amber-500 text-slate-950 font-bold py-2.5 rounded-xl">{loading ? 'Creating...' : 'Continue to 2027 Application'}</button>
        </form>
        <p className="text-center text-sm text-slate-600 mt-6">Already registered? <Link href="/login" className="text-amber-600 font-semibold">Sign In</Link></p>
      </div>
    </div>
  )
}
