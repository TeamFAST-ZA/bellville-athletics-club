import Link from 'next/link'
import { Shield, MapPin, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-16 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-3 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 font-bold text-white text-base">
            <img src="/logos/crest.png" alt="Bellville Athletics Club" className="w-8 h-8 object-contain rounded-lg bg-white p-0.5" />
            <span>BELLVILLE <span className="text-amber-400">ATHLETICS</span></span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Affiliated with Western Province Athletics (WPA), Athletics South Africa (ASA), and World Athletics.
          </p>
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Carl Cronje Drive, Bellville, Cape Town
          </p>
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" /> bellvilleathleticsclub@gmail.com
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Club Navigation</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link href="/about" className="hover:text-amber-400 transition">About & Heritage</Link>
            <Link href="/disciplines" className="hover:text-amber-400 transition">Disciplines</Link>
            <Link href="/coaches" className="hover:text-amber-400 transition">Coaching Staff</Link>
            <Link href="/licensing" className="hover:text-amber-400 transition">2027 Licensing</Link>
            <Link href="/kit" className="hover:text-amber-400 transition">Club Kit & Gear</Link>
            <Link href="/contact" className="hover:text-amber-400 transition">Contact Us</Link>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-amber-400" /> POPIA Privacy & Data Protection
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            In compliance with South Africa&apos;s Protection of Personal Information Act (POPIA), athlete identity records, minor guardian details, and medical information are encrypted, restricted to authorized club officials, and used solely for Bellville Athletics Club, WPA, and ASA licensing administration.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Bellville Athletics Club (Track &amp; Field). All rights reserved.
      </div>
    </footer>
  )
}
