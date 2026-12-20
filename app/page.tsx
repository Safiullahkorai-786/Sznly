import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Heart,
  MapPin,
  Music2,
  Sparkles,
  Users,
} from "lucide-react";

const themes = [
  {
    name: "Rosewater Romance",
    mood: "Soft, floral, timeless",
    style: "bg-gradient-to-br from-[#f8e7e6] via-[#f1d5d4] to-[#d8a9a8]",
    ink: "text-[#713f49]",
    ornament: "✳",
  },
  {
    name: "Royal Burgundy",
    mood: "Rich, classic, elegant",
    style: "bg-gradient-to-br from-[#5b1e32] via-[#7d3047] to-[#321321]",
    ink: "text-[#fff0e5]",
    ornament: "✦",
  },
  {
    name: "Emerald Garden",
    mood: "Botanical, fresh, graceful",
    style: "bg-gradient-to-br from-[#dce8d9] via-[#a8c2a6] to-[#58785f]",
    ink: "text-[#23432f]",
    ornament: "❋",
  },
  {
    name: "Midnight Celestial",
    mood: "Dreamy, luminous, modern",
    style: "bg-gradient-to-br from-[#18233f] via-[#303c68] to-[#101528]",
    ink: "text-[#f3e9c9]",
    ornament: "✧",
  },
  {
    name: "Mehndi Glow",
    mood: "Festive, vibrant, joyful",
    style: "bg-gradient-to-br from-[#f1c76d] via-[#d98b42] to-[#8b3e35]",
    ink: "text-[#48251e]",
    ornament: "❀",
  },
  {
    name: "Minimal Editorial",
    mood: "Clean, understated, chic",
    style: "bg-gradient-to-br from-[#f5f1e9] via-[#e3ddd2] to-[#c8c1b5]",
    ink: "text-[#38332e]",
    ornament: "＋",
  },
];

const steps = [
  ["01", "Choose an occasion", "Start with a wedding, engagement, birthday, or another celebration."],
  ["02", "Make it yours", "Pick a design, add your event schedule, venue, photos, and personal details."],
  ["03", "Share one beautiful link", "Publish your invitation and send it to guests. They can view details and RSVP where enabled."],
];

export default function Homepage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#faf8f5] text-[#211827]">
      <header className="sticky top-0 z-40 border-b border-[#e8e1da]/80 bg-[#faf8f5]/95 backdrop-blur-xl">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" aria-label="Sznly home" className="flex items-center gap-2">
            <span className="font-serif text-[2rem] font-semibold leading-none tracking-[-0.08em] text-[#211827]">sznly</span>
            <span className="mt-2 hidden h-1.5 w-1.5 rounded-full bg-[#b77b73] sm:block" />
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-[#746b70] md:flex">
            <Link href="#themes" className="transition-colors hover:text-[#211827]">Themes</Link>
            <Link href="#how-it-works" className="transition-colors hover:text-[#211827]">How it works</Link>
            <Link href="#features" className="transition-colors hover:text-[#211827]">Features</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-[#51464e] transition-colors hover:text-[#211827]">Sign in</Link>
            <Link href="/create/occasion" className="inline-flex items-center gap-2 rounded-full bg-[#211827] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#392b3a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e687e]">
              Get started <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <section className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#ead9d0]/55 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-48 bottom-0 -z-10 h-[26rem] w-[26rem] rounded-full bg-[#e9e6d9]/70 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-20 sm:px-8 md:pb-32 md:pt-28 lg:grid-cols-[1.03fr_0.97fr] lg:gap-16">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e7d9d0] bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#8b625f] shadow-sm">
              <Sparkles size={14} aria-hidden="true" /> Invitations with a little more feeling
            </div>
            <h1 className="font-serif text-[3.35rem] font-medium leading-[1.02] tracking-[-0.055em] text-[#211827] sm:text-6xl lg:text-[4.65rem]">
              Some moments deserve more than an envelope.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#746b70] sm:text-lg">
              Create a beautiful invitation website for the moments you want people to remember. Your story, your style, one link to share.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/create/occasion" className="inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-[#211827] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-[#211827]/10 transition hover:-translate-y-0.5 hover:bg-[#392b3a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e687e]">
                Create your invitation <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="#themes" className="inline-flex min-h-13 items-center justify-center rounded-full border border-[#dcd2ca] bg-white/70 px-7 py-4 text-sm font-semibold text-[#51464e] transition hover:border-[#bda9a0] hover:bg-white">
                Explore the themes
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-[#847a7e]">
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#75876d]" /> Start for free</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#75876d]" /> No design skills needed</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-[#75876d]" /> Shareable invitation link</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem]">
            <div aria-hidden="true" className="absolute -left-7 top-12 h-28 w-28 rounded-full border border-[#d9c4b7] opacity-70" />
            <div aria-hidden="true" className="absolute -right-5 bottom-10 h-36 w-36 rounded-full bg-[#e8d8c8]/60 blur-2xl" />
            <div className="relative rotate-[1.5deg] rounded-[2rem] border border-white/80 bg-white/75 p-3 shadow-[0_30px_90px_-35px_rgba(45,30,38,0.35)] backdrop-blur">
              <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#f7e9e3] via-[#f0d9d1] to-[#d7b6ac] px-7 py-10 text-center sm:px-12 sm:py-14">
                <div aria-hidden="true" className="absolute inset-4 rounded-[1.1rem] border border-[#a46d68]/35" />
                <div aria-hidden="true" className="absolute left-8 top-8 font-serif text-3xl text-[#a46d68]/55">✳</div>
                <div aria-hidden="true" className="absolute bottom-8 right-8 font-serif text-3xl text-[#a46d68]/55">✳</div>
                <p className="relative text-[0.62rem] font-semibold uppercase tracking-[0.32em] text-[#8b5a5b]">Together with our families</p>
                <p className="relative mt-9 font-serif text-2xl italic text-[#75464d] sm:text-3xl">Joyfully invite you to celebrate</p>
                <h2 className="relative mt-5 font-serif text-5xl leading-none tracking-[-0.05em] text-[#542f3b] sm:text-6xl">Ayesha <span className="text-[#a66d70]">&</span> Hamza</h2>
                <div className="relative mx-auto my-8 h-px w-20 bg-[#a46d68]/50" />
                <p className="relative text-xs font-semibold uppercase tracking-[0.22em] text-[#75464d]">Saturday · 18 April 2027</p>
                <p className="relative mt-2 text-sm text-[#805e60]">The Garden Pavilion · Lahore</p>
                <div className="relative mx-auto mt-9 inline-flex items-center gap-2 rounded-full border border-[#a46d68]/40 bg-white/35 px-5 py-2 text-xs font-semibold text-[#75464d]">
                  <CalendarDays size={13} aria-hidden="true" /> View celebration details
                </div>
              </div>
              <div className="flex items-center justify-between px-3 py-3 text-[0.68rem] font-medium tracking-wide text-[#847a7e]">
                <span>AN INVITATION TO REMEMBER</span><span>SZ NLY · 01</span>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-8 hidden items-center gap-3 rounded-2xl border border-[#eee5de] bg-white px-4 py-3 shadow-xl shadow-[#211827]/10 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5ebe6] text-[#8b625f]"><Heart size={18} aria-hidden="true" /></span>
              <span><span className="block text-xs font-semibold text-[#392b3a]">Made to feel personal</span><span className="mt-0.5 block text-[0.68rem] text-[#8b8184]">Every detail, thoughtfully yours</span></span>
            </div>
          </div>
        </div>
      </section>

      <section id="themes" className="scroll-mt-24 border-y border-[#eee7e0] bg-white px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">Find your feeling</p>
              <h2 className="mt-4 font-serif text-4xl tracking-[-0.04em] text-[#211827] sm:text-5xl">A style for every story.</h2>
              <p className="mt-4 max-w-xl leading-7 text-[#746b70]">From soft and romantic to bold and celebratory, choose a look that feels like your occasion.</p>
            </div>
            <Link href="/create/theme" className="inline-flex items-center gap-2 text-sm font-semibold text-[#6f4d5d] transition hover:text-[#211827]">Browse themes <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {themes.map((theme, index) => (
              <article key={theme.name} className="group overflow-hidden rounded-2xl border border-[#eee7e0] bg-[#faf8f5] p-2 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#211827]/8">
                <div className={`relative flex h-48 items-center justify-center overflow-hidden rounded-xl ${theme.style}`}>
                  <span aria-hidden="true" className={`absolute left-5 top-4 font-serif text-3xl opacity-60 ${theme.ink}`}>{theme.ornament}</span>
                  <span aria-hidden="true" className={`absolute bottom-4 right-5 font-serif text-3xl opacity-60 ${theme.ink}`}>{theme.ornament}</span>
                  <div className={`relative max-w-[80%] text-center ${theme.ink}`}>
                    <p className="text-[0.55rem] font-semibold uppercase tracking-[0.3em] opacity-75">YOU ARE INVITED</p>
                    <p className="mt-3 font-serif text-3xl italic tracking-[-0.04em]">A celebration</p>
                    <div className="mx-auto mt-3 h-px w-12 bg-current opacity-40" />
                    <p className="mt-3 text-[0.58rem] font-medium uppercase tracking-[0.2em] opacity-75">18 · 04 · 2027</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-4">
                  <div><h3 className="text-sm font-semibold text-[#392b3a]">{theme.name}</h3><p className="mt-1 text-xs text-[#8b8184]">{theme.mood}</p></div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6dcd4] bg-white text-[#6f4d5d] transition group-hover:bg-[#211827] group-hover:text-white"><ArrowRight size={15} aria-hidden="true" /></span>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 text-xs text-[#8b8184]">Theme previews are illustrative. Choose a theme in the editor to personalise your invitation.</p>
        </div>
      </section>

      <section id="features" className="scroll-mt-24 px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">More than a pretty page</p>
            <h2 className="mt-4 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">Everything guests need, in one place.</h2>
            <p className="mt-4 leading-7 text-[#746b70]">A thoughtful guest experience, from the first look to the day itself.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: CalendarDays, title: "Event schedule", description: "Share each function, date, time, and venue in one clear itinerary." },
              { icon: MapPin, title: "Venue directions", description: "Help guests find the celebration with a direct map link." },
              { icon: Users, title: "Guest responses", description: "Collect RSVPs and keep responses organised in your dashboard." },
              { icon: Music2, title: "Personal touches", description: "Add photos and optional music to make the invitation yours." },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="rounded-2xl border border-[#eae2db] bg-white p-6 shadow-sm shadow-[#211827]/[0.02]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4ebe5] text-[#805d63]"><Icon size={19} aria-hidden="true" /></span>
                  <h3 className="mt-5 font-semibold text-[#392b3a]">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#81777b]">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 border-y border-[#eee7e0] bg-[#f2eee8] px-5 py-20 sm:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a16f68]">A simple little journey</p>
            <h2 className="mt-4 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">From idea to invitation in a few steps.</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <article key={number} className="border-t border-[#d8cbc1] pt-5">
                <span className="font-serif text-3xl italic text-[#a16f68]">{number}</span>
                <h3 className="mt-5 text-lg font-semibold text-[#392b3a]">{title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-[#746b70]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 md:py-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#211827] px-7 py-16 text-center text-white sm:px-12 md:py-20">
          <div aria-hidden="true" className="absolute -left-24 -top-28 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -bottom-36 -right-20 h-96 w-96 rounded-full border border-white/10" />
          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d7b4a9]">Your moment starts here</p>
            <h2 className="mt-5 font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">Make the invitation part of the memory.</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/70">Start with a free invitation, make it your own, and share it with the people who matter.</p>
            <Link href="/create/occasion" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#f3e6dd] px-7 py-4 text-sm font-semibold text-[#211827] transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Start creating for free <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <p className="mt-5 inline-flex items-center gap-2 text-xs text-white/55"><Clock3 size={13} aria-hidden="true" /> Free invitations include a 30-day publication period.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e8e1da] bg-white px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div><Link href="/" className="font-serif text-2xl font-semibold tracking-[-0.08em] text-[#211827]">sznly</Link><p className="mt-2 text-xs text-[#8b8184]">Make every moment an occasion.</p></div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#746b70]"><Link href="#themes" className="hover:text-[#211827]">Themes</Link><Link href="#features" className="hover:text-[#211827]">Features</Link><Link href="/login" className="hover:text-[#211827]">Sign in</Link><Link href="/create/occasion" className="hover:text-[#211827]">Create invitation</Link></div>
          <p className="text-xs text-[#9a9093]">© {new Date().getFullYear()} Sznly. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
