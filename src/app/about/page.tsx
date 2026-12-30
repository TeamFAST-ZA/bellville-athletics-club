import Link from 'next/link'
import { Award, History, Users, ArrowRight } from 'lucide-react'

const SA_REPRESENTATIVES = [
  'Antonio Alkana', 'Rocco van Rooyen', 'Esther Brand', 'Ewald Bonzet',
  'Marcus la Grange', 'Bobang Phiri', 'John van Reenen', 'Marius van Heerden',
  'Chantelle Terblanche', 'Heidi de Kock', 'Desire du Plessis', 'Marilize Engelbrecht',
  'Thea Kitshoff', 'Esmari le Roux', 'Tanya Peckham', 'Cornelius Uys',
  'Adri van der Merwe', 'Marius Hugo-Schlechter', 'Hennie Kotze', 'Elana van Zyl', 'Terence Brown',
]

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-10 space-y-4">
        <p className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
          <Award className="w-4 h-4" /> Founded 1933 • Bellville Athletics Stadium
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold">About Bellville Athletics Club</h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Welcoming athletes aged 9 and older across all Track & Field disciplines, Bellville Athletics Club pairs grassroots youth development with internationally qualified coaching in Cape Town.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded-2xl p-6 space-y-3 shadow-sm">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <History className="w-5 h-5 text-amber-500" /> Our History & Heritage
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            The club began in 1933 as the Parow Athletics and Cycling Club, becoming the Bellville Athletics and Cycling Club in 1938. In 1958, the athletics and cycling sections separated, establishing Bellville Athletics Club as an independent athletics body.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            As road running expanded in 1982, the club structured dedicated Track & Field and Road Running committees under the unified Bellville Athletics Club banner—consistently contributing top junior and senior athletes to Western Province Athletics (WPA) and Athletics South Africa (ASA) squads.
          </p>
        </div>

        <div className="bg-white border rounded-2xl p-6 space-y-3 shadow-sm">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" /> Inclusive Excellence
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Located on Carl Cronje Drive in Bellville, our coaching team delivers structured weekday sessions from 16:00 to 19:00 across sprints, hurdles, jumps, throws, middle/long distance, race walking, and multi-events.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            We promote fair, non-discriminatory athlete development under the constitutions and rules of WPA, ASA, and World Athletics.
          </p>
          <div className="pt-2">
            <Link href="/register" className="inline-flex items-center gap-1.5 bg-amber-500 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm hover:bg-amber-400 transition">
              Join for 2027 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-xl font-bold">South African International Representatives</h2>
        <p className="text-sm text-slate-600">
          Bellville Athletics Club athletes who have represented South Africa on the international stage include:
        </p>
        <div className="flex flex-wrap gap-2">
          {SA_REPRESENTATIVES.map((athlete) => (
            <span key={athlete} className="text-xs font-semibold bg-slate-100 text-slate-800 border px-3 py-1.5 rounded-full">
              {athlete}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
