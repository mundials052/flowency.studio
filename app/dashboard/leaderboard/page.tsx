import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Crown, Medal, Trophy, Flame, BookOpen } from "lucide-react"
import { ROLE_BADGES, TIER_BADGES } from "@/lib/constants"

export default async function LeaderboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get current user profile
  const { data: currentProfile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Get leaderboard data
  const { data: leaderboard, error } = await supabase.from("leaderboard").select("*").limit(100)

  // Find current user's rank
  const userIndex = leaderboard ? leaderboard.findIndex((entry) => entry.id === user.id) : -1
  const userRank = userIndex !== -1 ? userIndex + 1 : null

  const getMedalIcon = (rank: number) => {
    if (rank === 1) return <Crown className="size-5 text-yellow-500" />
    if (rank === 2) return <Medal className="size-5 text-gray-400" />
    if (rank === 3) return <Medal className="size-5 text-amber-600" />
    return <span className="font-mono text-sm font-bold text-muted-foreground">#{rank}</span>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Ranking Global</h1>
          <p className="mt-2 font-mono text-muted-foreground">Veja como você se compara com outros estudantes</p>
        </div>

        {/* Current User Rank Card */}
        {userRank && currentProfile && (
          <Card className="mb-8 border-2 border-primary">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Sua Posição</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center">{getMedalIcon(userRank)}</div>
                <Avatar className="size-14">
                  {currentProfile.avatar_url && <AvatarImage src={currentProfile.avatar_url || "/placeholder.svg"} />}
                  <AvatarFallback className="font-mono">
                    {currentProfile.full_name?.[0]?.toUpperCase() || currentProfile.email[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-serif text-lg font-bold">{currentProfile.full_name || "Você"}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className="font-mono text-xs">Nível {currentProfile.level || 1}</Badge>
                    <span className="font-mono text-sm text-muted-foreground">{currentProfile.xp || 0} XP</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-serif text-2xl font-bold text-primary">#{userRank}</p>
                  <p className="font-mono text-xs text-muted-foreground">de {leaderboard ? leaderboard.length : 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top 3 Podium */}
        {leaderboard && leaderboard.length >= 3 && (
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            {/* 2nd Place */}
            <Card className="md:order-1">
              <CardContent className="pt-6 text-center">
                <div className="mb-3 flex justify-center">
                  <Medal className="size-12 text-gray-400" />
                </div>
                <Avatar className="mx-auto size-16 mb-3">
                  {leaderboard[1].avatar_url && <AvatarImage src={leaderboard[1].avatar_url || "/placeholder.svg"} />}
                  <AvatarFallback className="font-mono">
                    {leaderboard[1].full_name?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="font-serif text-lg font-bold line-clamp-1">{leaderboard[1].full_name || "Estudante"}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Badge className="font-mono text-xs">Nível {leaderboard[1].level}</Badge>
                  {leaderboard[1].subscription_tier !== "free" && (
                    <Badge
                      className={`${TIER_BADGES[leaderboard[1].subscription_tier as keyof typeof TIER_BADGES].color} font-mono text-xs`}
                    >
                      <Crown className="size-2.5 mr-0.5" />
                      {TIER_BADGES[leaderboard[1].subscription_tier as keyof typeof TIER_BADGES].label}
                    </Badge>
                  )}
                </div>
                <p className="font-mono text-sm text-primary mt-2">{leaderboard[1].xp} XP</p>
              </CardContent>
            </Card>

            {/* 1st Place */}
            <Card className="md:order-2 border-2 border-primary">
              <CardContent className="pt-6 text-center">
                <div className="mb-3 flex justify-center">
                  <Crown className="size-16 text-yellow-500" />
                </div>
                <Avatar className="mx-auto size-20 mb-3 border-4 border-primary">
                  {leaderboard[0].avatar_url && <AvatarImage src={leaderboard[0].avatar_url || "/placeholder.svg"} />}
                  <AvatarFallback className="font-mono text-lg">
                    {leaderboard[0].full_name?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="font-serif text-xl font-bold line-clamp-1">{leaderboard[0].full_name || "Estudante"}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Badge className="font-mono text-xs">Nível {leaderboard[0].level}</Badge>
                  {leaderboard[0].subscription_tier !== "free" && (
                    <Badge
                      className={`${TIER_BADGES[leaderboard[0].subscription_tier as keyof typeof TIER_BADGES].color} font-mono text-xs`}
                    >
                      <Crown className="size-2.5 mr-0.5" />
                      {TIER_BADGES[leaderboard[0].subscription_tier as keyof typeof TIER_BADGES].label}
                    </Badge>
                  )}
                </div>
                <p className="font-mono text-lg text-primary font-bold mt-2">{leaderboard[0].xp} XP</p>
                <div className="mt-3 flex justify-center gap-4 font-mono text-xs text-muted-foreground">
                  <span>{leaderboard[0].total_content_completed} conteúdos</span>
                  <span>{leaderboard[0].current_streak_days} dias</span>
                </div>
              </CardContent>
            </Card>

            {/* 3rd Place */}
            <Card className="md:order-3">
              <CardContent className="pt-6 text-center">
                <div className="mb-3 flex justify-center">
                  <Medal className="size-12 text-amber-600" />
                </div>
                <Avatar className="mx-auto size-16 mb-3">
                  {leaderboard[2].avatar_url && <AvatarImage src={leaderboard[2].avatar_url || "/placeholder.svg"} />}
                  <AvatarFallback className="font-mono">
                    {leaderboard[2].full_name?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <p className="font-serif text-lg font-bold line-clamp-1">{leaderboard[2].full_name || "Estudante"}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Badge className="font-mono text-xs">Nível {leaderboard[2].level}</Badge>
                  {leaderboard[2].subscription_tier !== "free" && (
                    <Badge
                      className={`${TIER_BADGES[leaderboard[2].subscription_tier as keyof typeof TIER_BADGES].color} font-mono text-xs`}
                    >
                      <Crown className="size-2.5 mr-0.5" />
                      {TIER_BADGES[leaderboard[2].subscription_tier as keyof typeof TIER_BADGES].label}
                    </Badge>
                  )}
                </div>
                <p className="font-mono text-sm text-primary mt-2">{leaderboard[2].xp} XP</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Full Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Trophy className="size-5" />
              Ranking Completo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {leaderboard ? leaderboard.slice(3).map((entry) => {
                const isCurrentUser = entry.id === user.id
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
                      isCurrentUser ? "bg-primary/10" : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex w-12 items-center justify-center">
                      <span className="font-mono text-sm font-bold text-muted-foreground">#{entry.rank}</span>
                    </div>
                    <Avatar className="size-10">
                      {entry.avatar_url && <AvatarImage src={entry.avatar_url || "/placeholder.svg"} />}
                      <AvatarFallback className="font-mono text-xs">
                        {entry.full_name?.[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif font-semibold line-clamp-1">
                        {entry.full_name || "Estudante"} {isCurrentUser && "(Você)"}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge className="font-mono text-[10px] px-1.5 py-0">Nível {entry.level}</Badge>
                        {entry.role !== "student" && (
                          <Badge
                            className={`${ROLE_BADGES[entry.role as keyof typeof ROLE_BADGES].color} font-mono text-[10px] px-1.5 py-0`}
                          >
                            {ROLE_BADGES[entry.role as keyof typeof ROLE_BADGES].label}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-primary">{entry.xp} XP</p>
                      <div className="flex gap-3 mt-1 font-mono text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <BookOpen className="size-3" />
                          {entry.total_content_completed}
                        </span>
                        <span className="flex items-center gap-1">
                          <Flame className="size-3" />
                          {entry.current_streak_days}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              }) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
