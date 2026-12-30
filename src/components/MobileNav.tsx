'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

export default function MobileNav({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Toggle Menu"
        className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-16 bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-2 shadow-xl z-50">
          <Link href="/about" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">
            About
          </Link>
          <Link href="/disciplines" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">
            Disciplines
          </Link>
          <Link href="/coaches" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">
            Coaches
          </Link>
          <Link href="/kit" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">
            Club Kit
          </Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">Contact</Link>
          <Link href="/contact" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">Contact</Link>
          <Link href="/licensing" onClick={() => setOpen(false)} className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400">
            2027 Licensing
          </Link>
          {!isLoggedIn && (
            <div className="pt-2 border-t border-slate-800 flex gap-2">
              <Link href="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-lg text-sm font-medium bg-slate-900 text-slate-200">
                Sign In
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className="flex-1 text-center py-2 rounded-lg text-sm font-bold bg-amber-500 text-slate-950">
                Join 2027
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
