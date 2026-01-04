import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { Star, Clock, BookOpen, Flame, Trophy, Crown, Edit, MapPin, Award, Mail, Instagram } from "lucide-react"
import { SITE_CONFIG, getXPProgress, ROLE_BADGES, TIER_BADGES } from "@/lib/constants"
import type { Profile, UserStats } from "@/lib/types"
import { ShareProfileButton } from "@/components/share-profile-button"
import { RetrospectiveButton } from "@/components/retrospective-button"

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  const { data: stats } = await supabase.from("user_stats").select("*").eq("user_id", user.id).single<UserStats>()

  const { data: userBadges } = await supabase
    .from("user_badges")
    .select("*, badge:badge_id(*)")
    .eq("user_id", user.id)
    .order("earned_at", { ascending: false })

  const { data: favorites } = await supabase
    .from("favorites")
    .select("*, content:content_id(*)")
    .eq("user_id", user.id)
    .limit(6)

  const { data: platforms } = await supabase.from("platforms").select("*")

  const userPlatforms = profile?.preferred_platforms
    ? platforms?.filter((p) => profile.preferred_platforms?.includes(p.id))
    : []

  if (!profile) redirect("/auth/login")

  const initials =
    profile.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || profile.email[0].toUpperCase()

  const xpProgress = getXPProgress(profile.xp || 0, profile.level || 1)
  const roleBadge = ROLE_BADGES[profile.role]
  const tierBadge = TIER_BADGES[profile.subscription_tier]

  const joinDate = new Date(profile.created_at).toLocaleDateString("pt-BR", {
    year: "numeric",
    month: "long",
  })

  return (
    <div className="min-h-screen bg-background">
      <div
        className="h-48 w-full bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20"
        style={
          profile.profile_header_url
            ? {
                backgroundImage: `url(${profile.profile_header_url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      />

      <div className="container mx-auto px-6 -mt-24 pb-8 max-w-6xl">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex flex-col items-center md:items-start">
                <Avatar className="size-40 border-4 border-background shadow-xl mb-4">
                  {profile.avatar_url && <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />}
                  <AvatarFallback className="text-4xl font-mono">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex gap-2">
                    <Link href="/dashboard/profile/edit">
                      <Button size="sm" variant="outline" className="gap-2 font-mono text-xs bg-transparent flex-1">
                        <Edit className="size-3" />
                        Editar
                      </Button>
                    </Link>
                    <ShareProfileButton profileId={user.id} profileName={profile.full_name || "Usuário"} />
                  </div>
                  <RetrospectiveButton profile={profile} stats={stats} badges={userBadges?.length || 0} />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                  <div>
                    <h1 className="text-4xl font-serif font-bold">{profile.full_name || "Estudante"}</h1>
                    <p className="font-mono text-sm text-muted-foreground mt-1">{profile.email}</p>

                    {profile.custom_location && (
                      <div className="flex items-center gap-2 mt-2 font-mono text-sm text-muted-foreground">
                        <MapPin className="size-4" />
                        {profile.custom_location}
                      </div>
                    )}

                    {profile.profile_link && (
                      <a
                        href={profile.profile_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-2 font-mono text-sm text-primary hover:underline group"
                      >
                        <span className="text-2xl animate-pulse group-hover:scale-110 transition-transform">
                          {profile.profile_link_icon || "🔗"}
                        </span>
                        <span>Link Pessoal</span>
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Badge className={`${roleBadge.color} font-mono text-xs`}>{roleBadge.label}</Badge>
                    <Badge className={`${tierBadge.color} font-mono text-xs`}>
                      {profile.subscription_tier !== "free" && <Crown className="size-3 mr-1" />}
                      {tierBadge.label}
                    </Badge>
                  </div>
                </div>

                {profile.bio && (
                  <p className="font-mono text-sm leading-relaxed text-muted-foreground mb-4">{profile.bio}</p>
                )}

                <div className="flex gap-6 mb-4 font-mono text-sm">
                  <div>
                    <span className="font-bold">{profile.followers_count || 0}</span>{" "}
                    <span className="text-muted-foreground">Seguidores</span>
                  </div>
                  <div>
                    <span className="font-bold">{profile.following_count || 0}</span>{" "}
                    <span className="text-muted-foreground">Seguindo</span>
                  </div>
                </div>

                {userPlatforms && userPlatforms.length > 0 && (
                  <div className="mb-4">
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

                <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Star className="size-4 text-primary" />
                      <span className="font-serif text-lg font-bold">Nível {profile.level || 1}</span>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">
                      {xpProgress.current}/{xpProgress.needed} XP
                    </span>
                  </div>
                  <Progress value={xpProgress.percentage} className="h-1.5" />
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="size-4 text-primary" />
                    <div>
                      <p className="font-serif text-lg font-bold">{stats?.total_content_completed || 0}</p>
                      <p className="font-mono text-xs text-muted-foreground">Conteúdos</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    <div>
                      <p className="font-serif text-lg font-bold">
                        {Math.floor((stats?.total_time_spent_minutes || 0) / 60)}h
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">Estudando</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Flame className="size-4 text-primary" />
                    <div>
                      <p className="font-serif text-lg font-bold">{stats?.current_streak_days || 0}</p>
                      <p className="font-mono text-xs text-muted-foreground">Dias Seguidos</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="size-4 text-primary" />
                    <div>
                      <p className="font-serif text-lg font-bold">{userBadges?.length || 0}</p>
                      <p className="font-mono text-xs text-muted-foreground">Badges</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            {/* Badges Collection */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">Coleção de Badges</h2>
                <Link href="/dashboard/badges">
                  <Button variant="ghost" size="sm" className="font-mono text-xs">
                    Ver Todas
                  </Button>
                </Link>
              </div>
              {userBadges && userBadges.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {userBadges.slice(0, 6).map((userBadge: any) => (
                    <Card key={userBadge.id}>
                      <CardHeader className="text-center pb-3">
                        <div className="text-4xl mb-2">
                          {userBadge.badge.icon_url ? (
                            <img
                              src={userBadge.badge.icon_url || "/placeholder.svg"}
                              alt=""
                              className="size-12 mx-auto"
                            />
                          ) : (
                            "🏆"
                          )}
                        </div>
                        <CardTitle className="font-serif text-sm">{userBadge.badge.name}</CardTitle>
                        <CardDescription className="font-mono text-xs line-clamp-2">
                          {userBadge.badge.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="text-center pt-0">
                        <p className="font-mono text-xs text-muted-foreground">
                          {new Date(userBadge.earned_at).toLocaleDateString("pt-BR")}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Trophy className="mx-auto size-12 text-muted-foreground mb-3" />
                    <p className="font-mono text-sm text-muted-foreground mb-4">Você ainda não ganhou nenhuma badge</p>
                    <Link href="/dashboard/badges">
                      <Button variant="outline" size="sm" className="font-mono text-xs bg-transparent">
                        Explorar Badges
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Favorite Content */}
            {favorites && favorites.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-serif font-bold">Conteúdos Favoritos</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {favorites.map((fav: any) => (
                    <Card key={fav.id}>
                      <CardHeader>
                        <div className="mb-2">
                          <Badge variant="secondary" className="font-mono text-xs">
                            {fav.content.content_type}
                          </Badge>
                        </div>
                        <CardTitle className="font-serif text-base line-clamp-1">{fav.content.title}</CardTitle>
                        <CardDescription className="font-mono text-xs line-clamp-2">
                          {fav.content.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Link href={`/dashboard/content/${fav.content.id}`}>
                          <Button variant="outline" size="sm" className="w-full font-mono text-xs bg-transparent">
                            Ver Conteúdo
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar: Additional Info */}
          <div className="space-y-6">
            {/* Achievements Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-lg flex items-center gap-2">
                  <Award className="size-5" />
                  Conquistas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">XP Total</span>
                  <span className="font-serif text-lg font-bold text-primary">{profile.xp || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">Nível Atual</span>
                  <span className="font-serif text-lg font-bold text-primary">{profile.level || 1}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">Badges Ganhas</span>
                  <span className="font-serif text-lg font-bold text-primary">{userBadges?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">Maior Sequência</span>
                  <span className="font-serif text-lg font-bold text-primary">
                    {stats?.longest_streak_days || 0} dias
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Social */}
            <Card>
              <CardHeader>
                <CardTitle className="font-serif text-lg">Contato</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Mail className="size-4" />
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={SITE_CONFIG.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Instagram className="size-4" />
                  @flowency.studio
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
