/**
 * ICS Generator - Creates .ics calendar files for invitation events
 * Generates valid iCalendar format compatible with Google Calendar, Outlook, Apple Calendar
 */

export function ics(invitation: any): string {
  const now = new Date()
  const events = invitation.events || []

  let calendar = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Sznly//Invitation Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH`

  events.forEach((event: any, index: number) => {
    const start = new Date(event.starts_at)
    const end = event.ends_at ? new Date(event.ends_at) : new Date(start.getTime() + 2 * 60 * 60 * 1000) // 2hr default

    calendar += `
BEGIN:VEVENT
UID:${invitation.slug}-${index}-${now.getTime()}@sznly.com
DTSTAMP:${now.toISOString().replace(/[-:]./, "").replace("T", " ").replace(".000", "")}
DTSTART:${start.toISOString().replace(/[-:]/g, "").replace("T", " ").replace("Z", "")}
DTEND:${end.toISOString().replace(/[-:]/g, "").replace("T", " ").replace("Z", "")}
SUMMARY:${event.title || "Event"}
DESCRIPTION:${invitation.title || "Sznly Invitation"}
LOCATION:${event.venue || invitation.venue || ""}
END:VEVENT`
  })

  calendar += `
END:VCALENDAR`

  return calendar
}

export function downloadICS(invitation: any) {
  const calendar = ics(invitation)
  const blob = new Blob([calendar], { type: "text/calendar" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${invitation.slug || "invitation"}.ics`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}