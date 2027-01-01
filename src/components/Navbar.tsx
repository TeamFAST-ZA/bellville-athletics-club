import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import MobileNav from '@/components/MobileNav'
import { Trophy, UserCircle, ShieldCheck } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let role = null
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    role = profile?.role
  }

  return (
    <nav className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-base sm:text-lg tracking-tight">
          <img src="/logos/crest.png" alt="Bellville Athletics Club" className="w-9 h-9 object-contain rounded-lg bg-white p-0.5" />
          <span>BELLVILLE <span className="text-amber-400">ATHLETICS</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <Link href="/about" className="hover:text-amber-400 transition">About</Link>
          <Link href="/disciplines" className="hover:text-amber-400 transition">Disciplines</Link>
          <Link href="/coaches" className="hover:text-amber-400 transition">Coaches</Link>
          <Link href="/licensing" className="hover:text-amber-400 transition">2027 Licensing</Link>
          <Link href="/kit" className="hover:text-amber-400 transition">Club Kit</Link>
          <Link href="/contact" className="hover:text-amber-400 transition">Contact</Link>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              {(role === 'coach' || role === 'admin') && (
                <Link href="/coach" className="flex items-center gap-1 bg-slate-800 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold hover:border-amber-500">
                  My Squad
                </Link>
              )}
              {(role === 'news_editor' || role === 'admin') && (
                <Link href="/news-editor" className="flex items-center gap-1 bg-slate-800 text-amber-300 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold hover:border-amber-500">
                  Write News
                </Link>
              )}
              {role === 'admin' && (
                <Link href="/admin" className="flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold">
                  <ShieldCheck className="w-4 h-4" /> Admin
                </Link>
              )}
              <Link href="/portal" className="flex items-center gap-1 bg-amber-500 text-slate-950 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold">
                <UserCircle className="w-4 h-4" /> Portal
              </Link>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white px-3 py-1.5">Sign In</Link>
              <Link href="/register" className="bg-amber-500 text-slate-950 px-4 py-2 rounded-lg text-sm font-bold hover:bg-amber-400 transition">Join / 2027 Licence</Link>
            </div>
          )}
          <MobileNav isLoggedIn={!!user} />
        </div>
      </div>
    </nav>
  )
}
