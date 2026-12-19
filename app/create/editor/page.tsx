import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { supabaseClient } from "@/lib/supabaseClient"

export default function CreateEditor() {
  const [name, setName] = useState<string>("")
  const [partner, setPartner] = useState<string>("")
  const [dressCode, setDressCode] = useState<string>("")
  const [rsvpEnabled, setRsvpEnabled] = useState<boolean>(false)
  const [error] = useState<string | null>(null)

  const handlePublish = async () => {
    if (!name.trim()) {
      setError("Invitation name is required")
      return
    }

    const publishedAt = new Date().toISOString()
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days

    const { error } = await supabaseClient
      .from("invitations")
      .update({
        title: name,
        validated_content: {
          dress_code: dressCode,
          rsvp_enabled: rsvpEnabled,
        },
        status: "published",
        published_at: publishedAt,
        expires_at: expiresAt,
      })
      .eq("owner_id", "") // In real app, use actual user ID

    if (error) {
      setError(error.message)
      return
    }

    // Navigate to invitation view
    window.location.href = `/invite/${name.toLowerCase().replace(/\s+/g, "-")}`
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-plum mb-6">Editor</h2>
        
        {error && <p className="text-red-600 mb-4">{error}</p>}
        
        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-plum mb-2">Invitation Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sarah & Michael's Wedding"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-plum mb-2">Partner/Spouse Name</label>
            <Input
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
              placeholder="Optional"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-plum mb-2">Dress Code</label>
            <Select onValueChange={setDressCode} defaultValue="">
              <SelectTrigger>
                <SelectValue placeholder="Select dress code" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No dress code</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="semi-formal">Semi-formal</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="traditional">Traditional</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-plum mb-2">RSVP</label>
            <Checkbox
              checked={rsvpEnabled}
              onCheckedChange={setRsvpEnabled}
            />
            <span className="ml-2 text-sm text-taupe">Enable RSVP for guests</span>
          </div>

          <button type="submit" onClick={handlePublish} className="w-full bg-plum text-white font-medium rounded-lg py-3 px-6 hover:bg-champagne hover:text-plum transition-colors">
            Publish Invitation
          </button>
        </form>
      </div>
    </main>
  )
}