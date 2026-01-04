import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Profile, UserStats } from "@/lib/types"
import { MapPin, Award, TrendingUp, Flame, ExternalLink } from "lucide-react"
import { ShareProfileButton } from "@/components/share-profile-button"
import { FollowButton } from "@/components/follow-button"

export default async function PublicProfilePage({ params }: { params: { id: string } }) {
  if (params.id === "edit") {
    redirect("/dashboard/profile/edit")
    return
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  // Não redireciona se o usuário não estiver logado - permite acesso público aos perfis

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(params.id)) {
    notFound()
    return
  }

  const { data: viewedProfile } = await supabase.from("profiles").select("*").eq("id", params.id).single<Profile>()

  if (!viewedProfile) notFound()

  // Check if viewing own profile
  const isOwnProfile = user?.id === params.id

  // Fetch user stats
  const { data: stats } = await supabase.from("user_stats").select("*").eq("user_id", params.id).single<UserStats>()

  // Fetch user badges
  const { data: userBadges } = await supabase
    .from("user_badges")
    .select("*, badge:badge_id(*)")
    .eq("user_id", params.id)
    .order("earned_at", { ascending: false })

  // Fetch favorite content
  const { data: favorites } = await supabase
    .from("favorites")
    .select("*, content:content_id(*)")
    .eq("user_id", params.id)
    .limit(6)

  // Fetch platforms
  const { data: platforms } = await supabase.from("platforms").select("*")
  const userPlatforms = viewedProfile?.preferred_platforms
    ? platforms?.filter((p) => viewedProfile.preferred_platforms?.includes(p.id))
    : []

  const calculateLevelProgress = (xp: number) => {
    const level = Math.floor(Math.sqrt(xp / 100)) + 1
    const currentLevelXP = Math.pow(level - 1, 2) * 100
    const nextLevelXP = Math.pow(level, 2) * 100
    const progress = ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    return { level, progress, currentLevelXP, nextLevelXP, xpInLevel: xp - currentLevelXP, xpNeeded: nextLevelXP - xp }
  }

  const levelInfo = calculateLevelProgress(viewedProfile.xp || 0)

  const getRoleBadge = (role: string) => {
    if (role === "head_admin") return { label: "Head Admin", variant: "destructive" as const, icon: "👑" }
    if (role === "admin") return { label: "Admin", variant: "default" as const, icon: "⚡" }
    return null
  }

  const getTierBadge = (tier: string) => {
    if (roleBadge && (roleBadge.label === "Admin" || roleBadge.label === "Head Admin")) {
      return { label: "Staff", color: "bg-green-500", icon: "🛡️" }
    }
    if (tier === "master") return { label: "Master", color: "bg-purple-500", icon: "💎" }
    if (tier === "accentia") return { label: "Accentia", color: "bg-blue-500", icon: "⭐" }
    return { label: "Basic", color: "bg-gray-500", icon: "🌱" }
  }

  const roleBadge = getRoleBadge(viewedProfile.role)
  const tierBadge = getTierBadge(viewedProfile.subscription_tier)

  return (
    <div className="min-h-screen bg-background">
      <div
        className="h-48 w-full bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20"
        style={
          viewedProfile.profile_header_url
            ? {
                backgroundImage: `url(${viewedProfile.profile_header_url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      />

      <div className="container mx-auto px-4 -mt-24 py-8 max-w-5xl">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                <AvatarImage src={viewedProfile.avatar_url || ""} />
                <AvatarFallback className="font-serif text-3xl">
                  {viewedProfile.full_name?.charAt(0) || "?"}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-3">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-3xl font-serif font-bold">{viewedProfile.full_name || "Usuário Flowency"}</h1>
                    {roleBadge && (
                      <Badge variant={roleBadge.variant} className="font-mono text-xs">
                        {roleBadge.icon} {roleBadge.label}
                      </Badge>
                    )}
                    <Badge className={`font-mono text-xs text-white ${tierBadge.color}`}>
                      {tierBadge.icon} {tierBadge.label}
                    </Badge>
                  </div>
                  <p className="font-mono text-sm text-muted-foreground">@{viewedProfile.username || viewedProfile.email?.split('@')[0]}</p>
                  {viewedProfile.custom_location && (
                    <p className="font-mono text-sm text-muted-foreground mt-1 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {viewedProfile.custom_location}
                    </p>
                  )}
                </div>

                {/* Botão de Retrospectiva e Redes Sociais */}
                <div className="flex flex-wrap gap-2">
                  <Link href={`/dashboard/profile/${viewedProfile.id}`}>
                    <Button variant="outline" size="sm" className="gap-2 font-mono text-xs">
                      Retrospectiva
                    </Button>
                  </Link>
                  {viewedProfile.instagram_url && (
                    <a
                      href={viewedProfile.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-sm text-primary hover:underline"
                    >
                      <span className="text-lg">📸</span>
                    </a>
                  )}
                  {viewedProfile.tiktok_url && (
                    <a
                      href={viewedProfile.tiktok_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-sm text-primary hover:underline"
                    >
                      <span className="text-lg">🎵</span>
                    </a>
                  )}
                  {viewedProfile.other_social_url && (
                    <a
                      href={viewedProfile.other_social_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-sm text-primary hover:underline"
                    >
                      <span className="text-lg">{viewedProfile.other_social_icon_url ? <img src={viewedProfile.other_social_icon_url} className="w-4 h-4" alt="Outra rede social" /> : "🔗"}</span>
                    </a>
                  )}
                </div>

                {viewedProfile.bio && <p className="font-mono text-sm text-muted-foreground">{viewedProfile.bio}</p>}

                <div className="flex gap-6 font-mono text-sm">
                  <div>
                    <span className="font-bold">{viewedProfile.followers_count || 0}</span>{" "}
                    <span className="text-muted-foreground">Seguidores</span>
                  </div>
                  <div>
                    <span className="font-bold">{viewedProfile.following_count || 0}</span>{" "}
                    <span className="text-muted-foreground">Seguindo</span>
                  </div>
                </div>

                {userPlatforms && userPlatforms.length > 0 && (
                  <div>
                    <p className="font-mono text-xs text-muted-foreground mb-2">Plataformas Preferidas:</p>
                    <div className="flex flex-wrap gap-2">
                      {userPlatforms.map((platform: any) => (
                        <Badge key={platform.id} variant="outline" className="font-mono text-xs">
                          {platform.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <span className="font-mono text-sm">
                      <strong>Nível {levelInfo.level}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-accent" />
                    <span className="font-mono text-sm">
                      <strong>{userBadges?.length || 0}</strong> badges
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <span className="font-mono text-sm">
                      <strong>{stats?.current_streak_days || 0}</strong> dias
                    </span>
                  </div>
                </div>

                <div className="space-y-1 max-w-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">
                      {(viewedProfile.xp || 0).toLocaleString()} XP
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {levelInfo.xpNeeded.toLocaleString()} XP
                    </span>
                  </div>
                  <Progress value={levelInfo.progress} className="h-2" />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-2">
                  {user && !isOwnProfile && <FollowButton currentUserId={user.id} targetUserId={params.id} />}
                  <ShareProfileButton profileId={params.id} profileName={viewedProfile.full_name || "Usuário Flowency"} />
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Stats Card */}
          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Estatísticas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Conteúdos completados</span>
                <span className="font-mono font-semibold">{stats?.total_content_completed || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Tempo total de estudo</span>
                <span className="font-mono font-semibold">
                  {Math.floor((stats?.total_time_spent_minutes || 0) / 60)}h
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Maior sequência</span>
                <span className="font-mono font-semibold">{stats?.longest_streak_days || 0} dias</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Idiomas explorados</span>
                <span className="font-mono font-semibold">{stats?.languages_explored?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Países explorados</span>
                <span className="font-mono font-semibold">{stats?.countries_explored?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-muted-foreground">Diversidade Cultural</span>
                <span className="font-mono font-semibold">{stats?.diversity_score || 0}%</span>
              </div>
            </CardContent>
          </Card>

          {/* Badges Card */}
          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Badges Conquistadas</CardTitle>
              <CardDescription className="font-mono text-xs">
                {userBadges?.length || 0} de todas as badges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3">
                {userBadges?.slice(0, 8).map((ub) => (
                  <div key={ub.id} className="flex flex-col items-center gap-1" title={ub.badge?.name}>
                    <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center text-2xl">
                      {ub.badge?.icon_url || "🏆"}
                    </div>
                    <span className="font-mono text-[10px] text-center line-clamp-1">{ub.badge?.name}</span>
                  </div>
                ))}
              </div>
              {userBadges && userBadges.length > 8 && (
                <Link href={`/dashboard/badges`}>
                  <button className="w-full mt-4 font-mono text-xs text-muted-foreground hover:text-foreground">
                    Ver todas ({userBadges.length})
                  </button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Favorites Card */}
          {favorites && favorites.length > 0 && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="font-serif">Conteúdos Favoritos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-3">
                  {favorites.map((fav) => (
                    <Link key={fav.id} href={`/dashboard/content/${fav.content_id}`}>
                      <Card className="hover:border-primary transition-colors cursor-pointer">
                        <CardHeader className="p-4">
                          <CardTitle className="font-serif text-sm line-clamp-2">{fav.content?.title}</CardTitle>
                          <CardDescription className="font-mono text-xs line-clamp-1">
                            {fav.content?.content_type}
                          </CardDescription>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
