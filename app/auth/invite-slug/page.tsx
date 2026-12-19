"use client"

import { useEffect, useState } from "react"
import { supabaseClient } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { getGuestData, isInvitationActive, getInvitationTheme } from "@/lib/themeRegistry"
import { LeafletMap } from "@/components/sections/leaflet-map"
import {ics} from "@/lib/icsGenerator"

export default function InvitePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const slug = searchParams.get("slug") || ""

  const [invitation, setInvitation] = useState<any>(null)
  const [themeConfig, setThemeConfig] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    fetchInvitation()
  }, [slug])

  const fetchInvitation = async () => {
    if (!slug) {
      setError("Invalid invitation slug")
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const { data, error: dbError } = await supabaseClient
        .from("invitations")
        .select(`
          *,
          occasions (
            title,
            occasion_type
          ),
          events (*),
          media (*)
        `)
        .eq("slug", slug)
        .single()

      if (dbError) throw dbError
      if (!data) {
        setError("Invitation not found")
        setIsLoading(false)
        return
      }

      // Check if invitation is active (not expired)
      if (!isInvitationActive(data)) {
        setError("This invitation has expired. The owner can reactivate it upon upgrade.")
        setIsLoading(false)
        return
      }

      setInvitation(data)
      setThemeConfig(getInvitationTheme(data.theme))
    } catch (err) {
      console.error(err)
      setError("Failed to load invitation")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) return <p>Loading invitation...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!invitation || !themeConfig) return null

  // Check reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mq.matches)
    mq.addEventListener("change", (e) => setReducedMotion(e.matches))
  }, [])

  const guestData = getGuestData(invitation)

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header with skip link */}
        <a href="#main-content" className="sr-only focus:focus-internal:outline-none focus:outline-offset-2 focus:outline-2 focus-plum">
          Skip to main content
        </a>

        <section id="main-content">
          {/* Theme-rendered content would go here */}
          {/* For now, render the guest data structure */}
          
          <header className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-plum mb-2">
              {invitation.title}
            </h1>
            {invitation.occasion?.title && (
              <p className="text-taupe">{invitation.occasion.title}</p>
            )}
          </header>

          {/* Opening section - theme-specific */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              Opening
            </h2>
            <p className="text-taupe">
              {invitation.events?.[0]?.title || "Celebrating together"}
            </p>
          </section>

          {/* Countdown section */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              Countdown
            </h2>
            <div id="countdown" className="text-3xl font-bold text-plum">
              {/* Countdown would be rendered here */}
              {new Date(invitation.expires_at).toLocaleDateString()}
            </div>
          </section>

          {/* Events section */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              Events
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {invitation.events?.map((event: any, idx: number) => (
                <div key={idx} className="p-4 rounded-lg border">
                  <h3 className="font-medium text-plum">{event.title}</h3>
                  <p className="text-taupe">
                    {event.starts_at ? new Date(event.starts_at).toLocaleDateString() : "Date TBD"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Gallery section */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              Gallery
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {invitation.media?.filter((m: any) => m.type === "photo").map((m: any, idx: number) => (
                <img
                  key={idx}
                  src={`/placeholder.jpg`}
                  alt={m.alt_text || "Gallery image"}
                  className="rounded-lg h-40 object-cover"
                />
              ))}
            </div>
          </section>

          {/* Venue section with map */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              Venue
            </h2>
            {invitation.venue && (
              <p className="text-taupe mb-4">{invitation.venue}</p>
            )}
            <LeafletMap
              coordinates={invitation.coordinates}
              address={invitation.address}
            />
          </section>

          {/* RSVP section */}
          <section className="mb-12 reduced-motion:transition-none">
            <h2 className="text-2xl font-medium text-plum mb-4">
              RSVP
            </h2>
            {invitation.rsvpEnabled && (
              <p className="text-taupe">
                Please let us know if you'll be attending. 
                <a href="/rsvp" className="text-plum underline">RSVP here</a>
              </p>
            )}
          </section>

          {/* Closing/calendar section */}
          <section className="mb-12 reduced-motion:transition-none">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-medium text-plum flex-1">
                Calendar
              </h2>
              <a
                href={ics(invitation)}
                download="invitation.icls"
                className="text-plum underline"
              >
                Download .ics
              </a>
            </div>
          </section>
        </section>
      </div>
    </main>
  )
}