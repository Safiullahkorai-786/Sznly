import { Search } from "lucide-react"
import { supabaseClient } from "@/lib/supabaseClient"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

export default function CreateTheme() {
  const [theme, setTheme] = useState<string>("rosewater-romance")
  const [error] = useState<string | null>(null)

  const themes = [
    { id: "rosewater-romance", name: "Rosewater Romance", description: "blush, rosewood, champagne; floral book opening" },
    { id: "royal-burgundy", name: "Royal Burgundy", description: "burgundy, antique gold, ivory; sealed envelope reveal" },
    { id: "emerald-garden", name: "Emerald Garden", description: "emerald, sage, cream; botanical growth" },
    { id: "midnight-celestial", name: "Midnight Celestial", description: "navy, violet, silver; constellation reveal" },
    { id: "golden-maharani", name: "Golden Maharani", description: "saffron, antique gold, maroon; ornamental gateway" },
    { id: "minimal-editorial", name: "Minimal Editorial", description: "warm white, taupe, charcoal; typography-led" },
  ]

  const handleSubmit = async () => {
    const { error } = await supabaseClient
      .from("invitations")
      .insert({ owner_id: "", theme, title: "", occasion_id: "", status: "draft" })

    if (error) {
      setError(error.message)
      return
    }

    window.location.href = "/create/editor"
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-plum mb-6">Select Theme</h2>
        
        {error && <p className="text-red-600 mb-4">{error}</p>}
        
        <p className="text-taupe mb-8">Choose a complete animated invitation theme:</p>
        
        <div className="grid grid-cols-2 gap-4 mx-auto" style={{ maxWidth: '600px' }}>
          {themes.map((t) => (
            <div
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`
                group border rounded-lg p-6 text-left cursor-pointer transition-all
                ${theme === t.id ? 'border-plum bg-plum/10 text-plum' : 'border-transparent bg-white'}
                ${theme === t.id ? 'after:content-["✓"] after:absolute after:right-3 after:top-3' : ''}
              `}
            >
              <h3 className="font-medium mb-1">{t.name}</h3>
              <p className="text-sm text-taupe line-clamp-2">{t.description}</p>
            </div>
          ))}
        </div>

        <button onClick={handleSubmit} className="mt-8 w-full bg-plum text-white font-medium rounded-lg py-3 px-6 hover:bg-champagne hover:text-plum transition-colors">
          Continue to Editor
        </button>
      </div>
    </main>
  )
}