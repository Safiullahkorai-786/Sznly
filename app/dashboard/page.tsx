import { Search } from "lucide-react"
import { supabaseClient } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export default function Dashboard() {
  const [invitations, setInvitations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      const { data: { user} } = await supabaseClient.auth.getUser()
      setUserId(user?.id ?? null)
      fetchInvitations()
    })()
  }, [])

  const fetchInvitations = async () => {
    if (!userId) return

    const { data, error } = await supabaseClient
      .from("invitations")
      .select(`
        *,
        occasions (
          title,
          occasion_type
        )
      `)
      .eq("owner_id", userId)
      .order("created_at", { ascending: false })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setInvitations(data || [])
    setLoading(false)
  }

  if (loading) return <p>Loading...</p>

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-plum">
            Dashboard
          </h1>
          <p className="text-taupe">
            Your invitations and rewards
          </p>
        </header>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        {invitations.length === 0 && (
          <p className="text-taupe text-center py-12">
            No invitations yet. <a href="/create" className="text-plum font-medium">Create your first invitation</a>.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="group border rounded-lg p-6 hover:bg-white transition-colors min-h-[300px]"
            >
              <h3 className="text-lg font-medium text-plum mb-2">
                {inv.title || "Untitled"}
              </h3>
              <p className="text-sm text-taupe mb-3">
                Theme: {inv.theme || "Not selected"}
              </p>
              <p className="text-sm text-taupe">
                {inv.occasions?.title || "Select an occasion"}
              </p>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-taupe small">
                  {new Date(inv.created_at).toLocaleDateString()}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.location.href = `/invite/${inv.slug}`}
                >
                  View
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
