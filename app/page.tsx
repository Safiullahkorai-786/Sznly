import { Search } from "lucide-react"
import { supabaseClient } from "@/lib/supabaseClient"

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-plum mb-6">
          Make every moment an occasion
        </h1>
        <p className="text-lg text-taupe mb-8 max-w-2xl mx-auto">
          Create immersive, animated invitation websites for weddings, birthdays,
          festivals, and more. Choose an occasion, select a theme, and share your
          invitation URL with guests.
        </p>
        <div className="space-y-4">
          <a href="/create" className="inline-block bg-champagne text-plum font-medium rounded-lg px-6 py-3 hover:bg-plum hover:text-white transition-colors">
            Start Creating
          </a>
          <a href="/features" className="inline-block border border-plum text-plum rounded-lg px-6 py-3 hover:bg-plum hover:text-white transition-colors">
            Features
          </a>
        </div>
      </div>
    </main>
  )
}