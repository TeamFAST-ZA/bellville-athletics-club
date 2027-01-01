import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { ArrowLeft, Calendar } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ClubArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: article } = await supabase.from('club_news').select('*').eq('id', id).eq('published', true).maybeSingle()
  if (!article) notFound()

  return (
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-950">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="bg-white border rounded-3xl overflow-hidden shadow-sm">
        {article.image_url && (
          <img src={article.image_url} alt={article.title} className="w-full max-h-[420px] object-cover border-b" />
        )}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
              Bellville AC News
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(article.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{article.title}</h1>
          <p className="text-base font-medium text-slate-700 leading-relaxed">{article.summary}</p>
          {article.body && (
            <div className="pt-4 border-t text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {article.body}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
