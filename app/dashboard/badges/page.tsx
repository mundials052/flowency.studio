import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Profile } from "@/lib/types"

export default async function BadgesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  const { data: allBadges } = await supabase.from("badges").select("*").order("requirement_value")

  const { data: userBadges } = await supabase.from("user_badges").select("*, badge:badge_id(*)").eq("user_id", user.id)

  const earnedBadgeIds = new Set(userBadges?.map((ub: any) => ub.badge_id) || [])

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav profile={profile} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Badges Conquistadas</h1>
          <p className="mt-2 font-mono text-muted-foreground">
            {userBadges?.length || 0} de {allBadges?.length || 0} badges desbloqueadas
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          {allBadges?.map((badge) => {
            const isEarned = earnedBadgeIds.has(badge.id)
            const earnedBadge = userBadges?.find((ub) => ub.badge_id === badge.id)

            return (
              <Card
                key={badge.id}
                className={`transition-all ${isEarned ? "border-primary shadow-md" : "opacity-60 grayscale"}`}
              >
                <CardHeader>
                  <div className="mb-3 text-center text-5xl">{badge.icon_url || "🏆"}</div>
                  <CardTitle className="text-center font-serif text-lg">{badge.name}</CardTitle>
                  <CardDescription className="text-center font-mono text-xs">{badge.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {isEarned && earnedBadge ? (
                    <p className="text-center font-mono text-xs text-primary">
                      Conquistada em {new Date(earnedBadge.earned_at).toLocaleDateString("pt-BR")}
                    </p>
                  ) : (
                    <p className="text-center font-mono text-xs text-muted-foreground">Ainda não desbloqueada</p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
