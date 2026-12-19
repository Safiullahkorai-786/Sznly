import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export default function Homepage() {
  const [newsletterEmail, setNewsletterEmail] = useState<string>("")
  const [showModal, setShowModal] = useState(false)

  const handleSubscribe = () => {
    setShowModal(true)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="border-b border-border bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <svg
              width="32"
              height="32"
              viewBox="0 0 360 72"
              class="logo-logo-logo"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M30 28 Q 30 36 60 36 Q 90 36 90 28 Q 90 20 60 20 Q 30 20 30 28 Z M 30 40 Q 30 48 60 48 Q 90 48 90 40 Q 90 32 60 32 Q 30 32 30 40 Z"
                fill="#211827"
              />
              <text
                x="60"
                y="44"
                font-family=" 'Playfair Display', serif"
                font-size="36"
                font-weight="400"
                letter-spacing="-0.02em"
                fill="#F7F2EC"
              >
                sznly
              </text>
            </svg>
            <span className="text-2xl font-semibold tracking-tighter text-plum">Sznly</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/create" className="text-taupe hover:text-plum transition-colors font-medium">
              Create Invitation
            </Link>
            <Link href="#features" className="text-taupe hover:text-plum transition-colors font-medium">
              Features
            </Link>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSubscribe}
            className="hidden md:block text-plum hover:bg-plum hover:text-white"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-24 px-6 md:py-32 lg:py-48 overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-plum mb-6">
                Make every moment an occasion
              </h1>
              <p className="text-taupe md:text-lg lg:text-xl leading-relaxed mb-8">
                Sznly creates immersive, animated invitation websites for weddings, birthdays,
                festivals, and more. Choose an occasion, select a theme, add your details, and
                share a URL. Your guests view event details, directions, calendar actions, and RSVP
                where enabled.
              </p>
              <div className="space-y-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => window.location.href = "/create"}
                  className="w-full"
                >
                  Start Creating Free
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleSubscribe}
                  className="w-full"
                >
                  Watch Demo
                </Button>
              </div>
            </div>
            <div className="relative flex justify-center items-center md:order-2">
              <Image
                src="/brand/sznly-logo-primary.svg"
                alt="Sznly logo"
                width={400}
                height={80}
                className="rounded-lg border border-border opacity-90"
              />
              {/* Floating invitation card */}
              <div
                className="absolute bottom-0 right-0 transform -rotate-6 opacity-20"
                style={{
                  background: "rgba(255,255,255,0.8)",
                  borderRadius: "50%",
                  width: "400px",
                  height: "400px",
                  top: "-100px",
                  right: "-100px",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Occasion Discovery */}
            <div>
              <h3 className="text-2xl font-bold text-plum mb-4">Choose Your Occasion</h3>
              <p className="text-taupe">
                Weddings, birthdays, festivals, engagements, graduations, and more. Each occasion
                has curated themes and animations designed for the celebration.
              </p>
            </div>
            {/* Theme Selection */}
            <div>
              <h3 className="text-2xl font-bold text-plum mb-4">Pick a Theme</h3>
              <p className="text-taupe">
                Six distinctive animated themes. Rosewater Romance, Royal Burgundy, Emerald Garden,
                Midnight Celestial, Mehndi Glow, and Minimal Editorial. No two themes are just a
                color swap—each has unique composition and animation choreography.
              </p>
            </div>
            {/* Referral Rewards */}
            <div>
              <h3 className="text-2xl font-bold text-plum mb-4">Earn with Referrals</h3>
              <p className="text-taupe">
                One qualified referral earns one premium design unlock, redeemable once on one
                invitation. No payment required by the referred user. Track your rewards in the
                dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-6">
            <div>
              <div className="w-12 h-12 rounded-lg bg-plum flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-medium text-plum">Select Occasion</h4>
              <p className="text-sm text-taupe">Choose wedding, birthday, festival, or more</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-lg bg-champagne flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-plum" />
              </div>
              <h4 className="font-medium text-plum">Select Theme</h4>
              <p className="text-sm text-taupe">Choose from 6 animated themes</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-lg bg-plum flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-medium text-plum">Enter Details</h4>
              <p className="text-sm text-taupe">Names, dates, venue, dress code, media</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-lg bg-champagne flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-plum" />
              </div>
              <h4 className="font-medium text-plum">Publish & Share</h4>
              <p className="text-sm text-taupe">Unique URL, 30-day free access, RSVP, calendar</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-6 bg-plum overflow-hidden">
        <div className="absolute inset-0" />
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Start Your Invitation Today
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Free invitations expire 30 days after first publication. Editing does not reset the
            clock. Upgrade to extend or reactivate your URL.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={() => window.location.href = "/create"}
            className="w-full"
          >
            Create Free Invitation
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-medium text-plum mb-4">Sznly</h4>
              <p className="text-taupe">
                Make every moment an occasion. Premium animated invitation websites, not
                printable cards.
              </p>
            </div>
            <div>
              <h5 className="font-medium text-plum mb-4">Product</h5>
              <ul className="space-y-2 text-taupe">
                <Link href="/features" className="hover:text-plum transition-colors">
                  <li>Features</li>
                </Link>
                <Link href="#features" className="hover:text-plum transition-colors">
                  <li>Themes</li>
                </Link>
                <Link href="#how-it-works" className="hover:text-plum transition-colors">
                  <li>How It Works</li>
                </Link>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-plum mb-4">Resources</h5>
              <ul className="space-y-2 text-taupe">
                <Link href="/blog" className="hover:text-plum transition-colors">
                  <li>Blog</li>
                </Link>
                <Link href="#features" className="hover:text-plum transition-colors">
                  <li>Theme Gallery</li>
                </Link>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-plum mb-4">Company</h5>
              <ul className="space-y-2 text-taupe">
                <Link href="#about" className="hover:text-plum transition-colors">
                  <li>About</li>
                </Link>
                <Link href="#referral" className="hover:text-plum transition-colors">
                  <li>Referral Program</li>
                </Link>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-taupe text-sm">2024 Sznly. All rights reserved.</p>
            <div className="flex gap-4">
          {/* Social links - placeholders */}
          {/* <a href="#" className="text-taupe hover:text-plum transition-colors" aria-label="Twitter" /> */}
          {/* <a href="#" className="text-taupe hover:text-plum transition-colors" aria-label="Instagram" /> */}
          {/* <a href="#" className="text-taupe hover:text-plum transition-colors" aria-label="LinkedIn" /> */}
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}