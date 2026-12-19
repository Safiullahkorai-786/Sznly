import { supabaseClient } from "@/lib/supabaseClient"
import { Input } from "@//components/ui/input"
import { Button } from "@//components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@//components/ui/select"
import { useState } from "react"

export default function CreateOccasion() {
  const [occasion, setOccasion] = useState<string>("wedding")
  const [title, setTitle] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Invitation title is required")
      return
    }

    const { error } = await supabaseClient
      .from("occasions")
      .insert({ title, occasion_type: occasion, slug: title.toLowerCase().replace(/\s+/g, "-"), status: "draft" })

    if (error) {
      setError(error.message)
      return
    }

    // Navigate to theme selection
    // In real app, use router.push
    window.location.href = "/create/theme"
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-plum mb-6">Select Occasion</h2>
        
        {error && <p className="text-red-600 mb-4">{error}</p>}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <Select onValueChange={setOccasion} defaultValue="wedding">
            <SelectTrigger>
              <SelectValue placeholder="Select occasion" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="wedding">Wedding</SelectItem>
              <SelectItem value="birthday">Birthday</SelectItem>
              <SelectItem value="graduation">Graduation</SelectItem>
              <SelectItem value="engagement">Engagement/Anniversary</SelectItem>
              <SelectItem value="baby-shower">Baby Shower</SelectItem>
              <SelectItem value="housewarming">Housewarming/Reunion</SelectItem>
              <SelectItem value="christmas">Christmas</SelectItem>
              <SelectItem value="halloween">Halloween</SelectItem>
              <SelectItem value="eid">Eid</SelectItem>
              <SelectItem value="diwali">Diwali</SelectItem>
              <SelectItem value="new-year">New Year</SelectItem>
            </SelectContent>
          </Select>

          <div>
            <label className="block text-sm font-medium text-plum mb-2">
              Invitation Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter invitation title"
              required
            />
          </div>

          <button type="submit" className="w-full bg-plum text-white font-medium rounded-lg py-3 px-6 hover:bg-champagne hover:text-plum transition-colors">
            Continue to Theme Selection
          </button>
        </form>
      </div>
    </main>
  )
}