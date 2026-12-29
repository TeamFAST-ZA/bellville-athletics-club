import Link from "next/link"
import { createClient } from "@/utils/supabase/server"
import { MapPin, Clock, Award, ArrowRight, Calendar } from "lucide-react"

export default async function HomePage() {
  const supabase = await createClient()
  const { data: events } = await supabase
    .from("events")
    .select("*")
    .gte("event_date", new Date().toISOString().split("T")[0])
    .order("event_date")
    .limit(6)

  return (
    <div className="min-h-screen">
      <section className="bg-slate-950 text-white py-20 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"><Award className="w-4 h-4" /> WPA, ASA & World Athletics Affiliated</p>
            <h1 className="text-4xl font-extrabold mb-4">Bellville Athletics Club <span className="text-amber-400">Track & Field</span></h1>
            <p className="text-slate-300 mb-6">Register online for 2027 membership and your official ASA/WPA permanent licence.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 font-bold px-5 py-3 rounded-xl">Register 2027 <ArrowRight className="w-4 h-4" /></Link>
              <Link href="/login" className="bg-slate-800 text-white font-semibold px-5 py-3 rounded-xl">Member Login</Link>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-sm text-slate-300">
            <div className="flex gap-3"><MapPin className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Bellville Athletics Stadium</p><p>Carl Cronje Drive, Bellville, Cape Town</p></div></div>
            <div className="flex gap-3"><Clock className="w-5 h-5 text-amber-400 shrink-0" /><div><p className="font-semibold text-white">Training Times</p><p>Monday – Friday, 16:00 to 19:00</p></div></div>
          </div>
        </div>
      </section>

      <section id="events" className="py-16 px-4 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Calendar className="w-6 h-6 text-amber-500" /> Upcoming WPA & Club Fixtures</h2>
        {events && events.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {events.map((ev) => (
              <div key={ev.id} className="bg-white p-5 rounded-2xl border shadow-sm flex items-start gap-4">
                <div className="bg-amber-100 text-amber-900 px-3 py-2 rounded-xl text-center shrink-0">
                  <span className="text-xs font-bold block">{ev.event_date}</span>
                  <span className="text-[10px] font-bold uppercase">{ev.governing_body}</span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{ev.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{ev.venue}</p>
                  {ev.description && <p className="text-sm text-slate-600 mt-1.5">{ev.description}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 bg-white border rounded-2xl p-8 text-center">Upcoming 2027 WPA & Bellville Athletics Club fixtures will appear here once added by club admin.</p>
        )}
      </section>

      <section className="py-14 px-4 bg-white border-t">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">About Bellville Athletics Club</h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Bellville Athletics Club (Track and Field) is located at the Bellville Athletics Stadium, Carl Cronje Drive, Bellville, South Africa. Specializing in Track and Field Athletics, our coaches offer coaching across all disciplines between 16:00 and 19:00 on weekdays. We are affiliated with WPA, ASA, and World Athletics.
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            <img src="/logos/165680734_387342022540475_99389701213125213_n-1-150x150.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/165680734_387342022540475_99389701213125213_n-1.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/75418845_2496792003702955_7016028729570754560_n-150x150.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/75418845_2496792003702955_7016028729570754560_n-300x300.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/75418845_2496792003702955_7016028729570754560_n.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0022-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0022-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0063-300x175.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0063-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0064-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0064-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0109-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0109-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0277-200x300.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0277-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0280-2-2-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/DSC_0280-2-2.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_0017-300x225.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_0017-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3186-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3186-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3227-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3227-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3230-300x200.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_3230-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_6436-225x300.png" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_6436.png" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_8086-225x300.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
            <img src="/logos/IMG_8086-scaled.jpg" alt="Athletics Affiliation" className="h-16 sm:h-20 object-contain" />
          </div>
        </div>
      </section>
    </div>
  )
}
