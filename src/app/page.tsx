import Link from "next/link"
import { createClient } from "@/utils/supabase/server"
import { getMixedAthleticsNews } from "@/lib/athleticsNews"
import NewsCarousel from "@/components/NewsCarousel"
import ClubSlideshow from "@/components/ClubSlideshow"
import { MapPin, Clock, Award, ArrowRight } from "lucide-react"
import { getCombinedFixtures } from "@/lib/athleticsFixtures"
import EventsCalendar from "@/components/EventsCalendar"

export default async function HomePage() {
  const supabase = await createClient()
  const news = await getMixedAthleticsNews()
  const { data: dbEvents } = await supabase.from("events").select("*").gte("event_date", new Date().toISOString().split("T")[0]).order("event_date")
  const fixtures = await getCombinedFixtures(dbEvents || [])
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

      <ClubSlideshow images={["/gallery/slide-1.png","/gallery/slide-2.jpg","/gallery/slide-3.jpg","/gallery/slide-4.jpg","/gallery/slide-5.jpg","/gallery/slide-6.jpg","/gallery/slide-7.jpg","/gallery/slide-8.jpg","/gallery/slide-9.jpg","/gallery/slide-10.jpg","/gallery/slide-11.jpg","/gallery/slide-12.jpg","/gallery/slide-13.jpg","/gallery/slide-14.jpg","/gallery/slide-15.jpg"]} />

      <NewsCarousel articles={news} />

      <EventsCalendar events={fixtures} />

      <section className="py-14 px-4 bg-white border-t">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">About Bellville Athletics Club</h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Bellville Athletics Club (Track and Field) is located at the Bellville Athletics Stadium, Carl Cronje Drive, Bellville, South Africa. Specializing in Track and Field Athletics, our coaches offer coaching across all disciplines between 16:00 and 19:00 on weekdays. We are affiliated with WPA, ASA, and World Athletics.
          </p>
          <div className="pt-6 grid grid-cols-3 gap-3 sm:gap-6 max-w-xl mx-auto items-center justify-items-center">
            <a href="https://wpa.org.za" target="_blank" rel="noopener noreferrer" title="Western Province Athletics" className="w-full h-16 sm:h-24 flex items-center justify-center overflow-hidden hover:opacity-80 transition">
              <img src="/logos/wpa.jpg" alt="Western Province Athletics" className="w-full h-full object-contain scale-110 sm:scale-125" />
            </a>
            <a href="https://athleticssa.org.za" target="_blank" rel="noopener noreferrer" title="Athletics South Africa" className="w-full h-16 sm:h-24 flex items-center justify-center p-1 sm:p-2 hover:opacity-80 transition">
              <img src="/logos/asa.jpg" alt="Athletics South Africa" className="max-h-full max-w-full object-contain" />
            </a>
            <a href="https://worldathletics.org" target="_blank" rel="noopener noreferrer" title="World Athletics" className="w-full h-16 sm:h-24 flex items-center justify-center p-1 sm:p-2 hover:opacity-80 transition">
              <img src="/logos/world-athletics.jpg" alt="World Athletics" className="max-h-full max-w-full object-contain" />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
