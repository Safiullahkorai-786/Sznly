"use client";

import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export default function Homepage() {
  const [showModal, setShowModal] = useState(false)

  const handleSubscribe = () => setShowModal(true)

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="sticky top-0 z-50 border-b border-border bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <svg width="32" height="32" viewBox="0 0 360 72" className="logo-logo-logo" xmlns="http://www.w3.org/2000/svg">
              <path d="M30 28 Q 30 36 60 36 Q 90 36 90 28 Q 90 20 60 20 Q 30 20 30 28 Z M 30 40 Q 30 48 60 48 Q 90 48 90 40 Q 90 32 60 32 Q 30 32 30 40 Z" fill="#211827" />
              <text x="60" y="44" fontFamily="'Playfair Display', serif" fontSize="36" fontWeight="400" letterSpacing="-0.02em" fill="#F7F2EC">sznly</text>
            </svg>
            <span className="text-2xl font-semibold tracking-tighter text-plum">Sznly</span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <Link href="/create" className="font-medium text-taupe transition-colors hover:text-plum">Create Invitation</Link>
            <Link href="#features" className="font-medium text-taupe transition-colors hover:text-plum">Features</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-plum transition-colors hover:text-taupe">Sign in</Link>
            <Button type="button" variant="outline" size="sm" onClick={handleSubscribe} className="hidden text-plum hover:bg-plum hover:text-white md:block">Get Started</Button>
          </div>
        </div>
      </nav>

      <section className="relative overflow-hidden px-6 py-24 md:py-32 lg:py-48">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="mb-6 text-5xl font-bold leading-tight text-plum md:text-6xl lg:text-7xl">Make every moment an occasion</h1>
            <p className="mb-8 text-taupe md:text-lg lg:text-xl">Sznly creates immersive, animated invitation websites for weddings, birthdays, festivals, and more. Choose an occasion, select a theme, add your details, and share a URL. Your guests view event details, directions, calendar actions, and RSVP where enabled.</p>
            <div className="space-y-4">
              <Button type="button" variant="primary" size="lg" onClick={() => { window.location.href = "/create" }} className="w-full">Start Creating Free</Button>
              <Button type="button" variant="outline" size="lg" onClick={handleSubscribe} className="w-full">Watch Demo</Button>
            </div>
          </div>
          <div className="relative flex items-center justify-center">
            <Image src="/brand/sznly-logo-primary.svg" alt="Sznly logo" width={400} height={80} className="rounded-lg border border-border opacity-90" />
            <div className="absolute -right-24 -top-24 h-[400px] w-[400px] -rotate-6 rounded-full bg-white/80 opacity-20" />
          </div>
        </div>
      </section>

      <section id="features" className="bg-white px-6 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div><h2 className="mb-4 text-2xl font-bold text-plum">Choose Your Occasion</h2><p className="text-taupe">Weddings, birthdays, festivals, engagements, graduations, and more. Each occasion has curated themes and animations designed for the celebration.</p></div>
          <div><h2 className="mb-4 text-2xl font-bold text-plum">Pick a Theme</h2><p className="text-taupe">Six distinctive animated themes: Rosewater Romance, Royal Burgundy, Emerald Garden, Midnight Celestial, Mehndi Glow, and Minimal Editorial.</p></div>
          <div><h2 className="mb-4 text-2xl font-bold text-plum">Earn with Referrals</h2><p className="text-taupe">Qualified referrals can earn premium design unlocks. Track your rewards in the dashboard.</p></div>
        </div>
      </section>

      <section id="how-it-works" className="px-6 py-20">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-4">
          {["Select Occasion", "Select Theme", "Enter Details", "Publish & Share"].map((step, index) => (
            <div key={step}>
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-lg ${index % 2 === 0 ? "bg-plum text-white" : "bg-champagne text-plum"}`}><Search className="h-6 w-6" /></div>
              <h3 className="font-medium text-plum">{step}</h3>
              <p className="text-sm text-taupe">{["Choose wedding, birthday, festival, or more", "Choose from six invitation themes", "Add names, dates, venue, dress code, and media", "Share a unique invitation URL with your guests"][index]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-plum px-6 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-6 text-4xl font-bold text-white md:text-5xl lg:text-6xl">Start Your Invitation Today</h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-white/80">Free invitations expire 30 days after first publication. Editing does not reset the clock. Upgrade to extend or reactivate your URL.</p>
          <Button type="button" variant="primary" size="lg" onClick={() => { window.location.href = "/create" }} className="w-full">Create Free Invitation</Button>
        </div>
      </section>

      <footer className="border-t border-border bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="grid gap-8 md:grid-cols-4">
            <div><h3 className="mb-4 font-medium text-plum">Sznly</h3><p className="text-taupe">Make every moment an occasion. Premium animated invitation websites, not printable cards.</p></div>
            <div><h3 className="mb-4 font-medium text-plum">Product</h3><ul className="space-y-2 text-taupe"><li><Link href="/create">Create Invitation</Link></li><li><Link href="#features">Features</Link></li><li><Link href="#how-it-works">How It Works</Link></li></ul></div>
            <div><h3 className="mb-4 font-medium text-plum">Resources</h3><ul className="space-y-2 text-taupe"><li><Link href="#features">Theme Gallery</Link></li></ul></div>
            <div><h3 className="mb-4 font-medium text-plum">Company</h3><ul className="space-y-2 text-taupe"><li><Link href="#features">About Sznly</Link></li></ul></div>
          </div>
          <p className="mt-8 border-t border-border pt-8 text-sm text-taupe">© {new Date().getFullYear()} Sznly. All rights reserved.</p>
        </div>
      </footer>

      {showModal && <div role="dialog" aria-modal="true" aria-labelledby="get-started-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"><div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"><h2 id="get-started-title" className="mb-3 text-xl font-semibold text-plum">Ready to create your invitation?</h2><p className="mb-6 text-taupe">Start with an occasion and choose a design that suits your celebration.</p><Button type="button" onClick={() => { window.location.href = "/create" }}>Start creating</Button><button type="button" onClick={() => setShowModal(false)} className="ml-3 text-sm text-taupe">Close</button></div></div>}
    </main>
  )
}
