'use client'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Newspaper } from 'lucide-react'
import type { NewsArticle } from '@/lib/athleticsNews'

export default function NewsCarousel({ articles }: { articles: NewsArticle[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || articles.length <= 1) return
    const timer = setInterval(() => {
      const el = scrollRef.current
      if (!el) return
      const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 10
      if (nearEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" })
      } else {
        el.scrollBy({ left: 340, behavior: "smooth" })
      }
    }, 3000)
    return () => clearInterval(timer)
  }, [paused, articles.length])

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return
    scrollRef.current.scrollBy({ left: dir === 'left' ? -340 : 340, behavior: 'smooth' })
  }

  const badgeStyle = (source: NewsArticle['source']) => {
    if (source === 'Bellville AC') return 'bg-amber-500/25 text-amber-300 border-amber-400/50'
    if (source === 'World Athletics') return 'bg-orange-500/20 text-orange-300 border-orange-500/40'
    if (source === 'WPA') return 'bg-sky-500/20 text-sky-300 border-sky-500/40'
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  }

  const fallbackLogo = (source: NewsArticle['source']) => {
    if (source === 'WPA') return '/logos/wpa.jpg'
    if (source === 'ASA') return '/logos/asa.jpg'
    return '/logos/world-athletics.jpg'
  }

  return (
    <section className="py-14 px-4 bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-amber-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Newspaper className="w-4 h-4" /> WPA, ASA & World Athletics Feed
            </p>
            <h2 className="text-2xl font-bold mt-1">Latest Athletics News</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => scroll('left')} aria-label="Previous stories" className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500 text-slate-200 transition">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => scroll('right')} aria-label="Next stories" className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500 text-slate-200 transition">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div ref={scrollRef} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)} className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth">
          {articles.map((item) => {
            const isFallback = !item.imageUrl || item.imageUrl.startsWith('/logos/')
            return (
              <a
                key={item.id}
                href={item.url}
                target={item.url.startsWith("/") ? undefined : "_blank"}
                rel={item.url.startsWith("/") ? undefined : "noopener noreferrer"}
                className="min-w-[290px] sm:min-w-[320px] max-w-[320px] snap-start bg-slate-900 border border-slate-800 hover:border-amber-500/60 rounded-2xl overflow-hidden flex flex-col justify-between transition group"
              >
                <div>
                  <div className={`h-40 w-full overflow-hidden flex items-center justify-center ${isFallback ? 'bg-white p-6' : 'bg-slate-800'}`}>
                    <img
                      src={item.imageUrl || fallbackLogo(item.source)}
                      alt={item.title}
                      className={isFallback ? 'max-h-full max-w-full object-contain' : 'w-full h-full object-cover group-hover:scale-105 transition duration-300'}
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-md border ${badgeStyle(item.source)}`}>
                        {item.source}
                      </span>
                      <span className="text-xs text-slate-400">{item.date}</span>
                    </div>
                    <h3 className="font-bold text-base text-white group-hover:text-amber-400 transition line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{item.excerpt}</p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-amber-400">
                  <span>Read Full Story</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
