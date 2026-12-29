import { Mail, MapPin, Clock, Send } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function ContactPage() {
  const emailTo = ['bellvilleathleticsclub', 'gmail.com'].join('@')
  const subject = encodeURIComponent('Bellville Athletics Club Enquiry')
  const body = encodeURIComponent(
    'Name & Surname: \r\nContact Number: \r\n\r\nMessage:\r\n'
  )
  const mailtoHref = `mailto:${emailTo}?subject=${subject}&body=${body}`

  return (
    <div className="max-w-4xl mx-auto px-4 py-14">
      <h1 className="text-3xl font-bold mb-2">Contact Bellville Athletics Club</h1>
      <p className="text-slate-600 mb-8">
        Have a question about joining, coaching, or 2027 ASA/WPA licensing? Reach out to our committee directly.
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-950 text-white rounded-2xl p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold">Email the Club</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Click the button below to open your email app pre-filled with your contact template for{' '}
              <span className="text-amber-400 font-semibold">{emailTo}</span>.
            </p>
          </div>

          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center gap-2 bg-amber-500 text-slate-950 font-bold px-5 py-3.5 rounded-xl hover:bg-amber-400 transition text-sm"
          >
            <Send className="w-4 h-4" />
            Send Email to {emailTo}
          </a>
        </div>

        <div className="bg-white border rounded-2xl p-7 space-y-5 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Stadium & Training Hours</h2>
          <div className="flex items-start gap-3 text-sm text-slate-600">
            <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Bellville Athletics Stadium</p>
              <p>Carl Cronje Drive, Bellville, Cape Town</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-sm text-slate-600">
            <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Training Sessions</p>
              <p>Monday – Friday, 16:00 to 19:00</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-sm text-slate-600">
            <Mail className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Direct Email</p>
              <a href={mailtoHref} className="text-amber-700 font-medium hover:underline">
                {emailTo}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
