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
  const { data: clubNewsRows } = await supabase.from("club_news").select("*").eq("published", true).order("created_at", { ascending: false }).limit(6)
  const news = await getMixedAthleticsNews(clubNewsRows || [])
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
            <section className="relative bg-slate-950 text-white overflow-hidden">
        <img
          src="/gallery/slide-6.jpg"
          alt="Bellville Athletics Stadium Track"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-rose-950/75" />
        <div className="relative max-w-5xl mx-auto px-4 py-20 sm:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
              <Award className="w-3.5 h-3.5" /> Founded 1933 • WPA, ASA &amp; World Athletics Affiliated
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
              Bellville Athletics Club <span className="text-amber-400">Track &amp; Field</span>
            </h1>
            <p className="text-slate-200 text-base mb-7 leading-relaxed">
              Developing Cape Town athletes from age 9 to international podiums. Register online for 2027 membership and your official ASA/WPA permanent licence.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg transition">
                Register 2027 <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/login" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-semibold px-6 py-3.5 rounded-xl transition">
                Member Portal
              </Link>
            </div>
          </div>

          <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-4 text-sm text-slate-200 shadow-2xl">
            <div className="flex gap-3">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Bellville Athletics Stadium</p>
                <p className="text-slate-300">Carl Cronje Drive, Bellville, Cape Town</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">Weekday Training Sessions</p>
                <p className="text-slate-300">Monday – Friday, 16:00 to 19:00</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
              <div className="bg-white/5 rounded-xl p-2.5"><p className="text-lg font-extrabold text-amber-400">1933</p><p className="text-[11px] text-slate-400">Club Heritage</p></div>
              <div className="bg-white/5 rounded-xl p-2.5"><p className="text-lg font-extrabold text-amber-400">13+</p><p className="text-[11px] text-slate-400">Event Coaches</p></div>
              <div className="bg-white/5 rounded-xl p-2.5"><p className="text-lg font-extrabold text-amber-400">14</p><p className="text-[11px] text-slate-400">T&amp;F Disciplines</p></div>
            </div>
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
