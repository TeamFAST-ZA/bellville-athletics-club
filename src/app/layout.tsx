import Footer from '@/components/Footer';
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Bellville Athletics Club | Track & Field & WPA Licensing',
  description: 'Official Bellville Athletics Club platform for Track & Field coaching, membership, and 2027 ASA/WPA licensing.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased`}>
        <Navbar />
        <main><main className="flex-1">{children}</main>
        <Footer /></main>
      </body>
    </html>
  )
}
