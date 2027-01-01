'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/disciplines', label: 'Disciplines' },
  { href: '/coaches', label: 'Coaches' },
  { href: '/licensing', label: '2027 Licensing' },
  { href: '/kit', label: 'Club Kit' },
  { href: '/contact', label: 'Contact' },
]

export default function MobileNav({ isLoggedIn }: { isLoggedIn?: boolean }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Toggle Menu"
        className="p-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-amber-400 transition"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-16 bg-slate-950 border-b border-slate-800 px-4 py-4 space-y-1.5 shadow-2xl z-50">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block py-2 px-3 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-900 hover:text-amber-400"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
