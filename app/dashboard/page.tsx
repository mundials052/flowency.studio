import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Clock, Flame, BookOpen, Target, Star } from "lucide-react"
import type { Profile, UserStats } from "@/lib/types"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  const { data: stats } = await supabase.from("user_stats").select("*").eq("user_id", user.id).single<UserStats>()

  // Get active quests
  const { data: activeQuests } = await supabase
    .from("user_quests")
    .select("*, quest:quest_id(*)")
    .eq("user_id", user.id)
    .eq("completed", false)
    .limit(3)

  const { data: recentContent } = await supabase
    .from("user_progress")
    .select("*, content:content_id(*)")
    .eq("user_id", user.id)
    .order("last_accessed", { ascending: false })
    .limit(3)

  const { data: recommendedContent } = await supabase
    .from("content")
    .select("*, accent:accent_id(*)")
    .eq("is_premium", false)
    .limit(6)

  if (!profile) redirect("/auth/login")

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Bem-vindo de volta, {profile.full_name || "Estudante"}!</h1>
          <p className="mt-2 font-mono text-muted-foreground">Continue sua jornada de aprendizado</p>
        </div>

        {/* Stats Overview */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 font-mono text-xs">
                <Star className="size-4" />
                XP Total
              </CardDescription>
              <CardTitle className="font-serif text-3xl">{profile.xp || 0}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 font-mono text-xs">
                <Clock className="size-4" />
                Tempo Total
              </CardDescription>
              <CardTitle className="font-serif text-3xl">
                {Math.floor((stats?.total_time_spent_minutes || 0) / 60)}h
              </CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 font-mono text-xs">
                <BookOpen className="size-4" />
                Conteúdos Concluídos
              </CardDescription>
              <CardTitle className="font-serif text-3xl">{stats?.total_content_completed || 0}</CardTitle>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="flex items-center gap-2 font-mono text-xs">
                <Flame className="size-4" />
                Sequência Atual
              </CardDescription>
              <CardTitle className="font-serif text-3xl">{stats?.current_streak_days || 0} dias</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            {/* Continue Learning */}
            {recentContent && recentContent.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-serif font-bold">Continue Aprendendo</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {recentContent.map((item: any) => (
                    <Card key={item.id} className="flex flex-col">
                      <CardHeader>
                        <div className="mb-2 flex items-center justify-between">
                          <Badge variant="secondary" className="font-mono text-xs">
                            {item.content.content_type}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">{item.progress_percentage}%</span>
                        </div>
                        <CardTitle className="font-serif text-lg">{item.content.title}</CardTitle>
                        <CardDescription className="font-mono text-sm line-clamp-2">
                          {item.content.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="mt-auto">
                        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${item.progress_percentage}%` }}
                          />
                        </div>
                        <Link href={`/dashboard/content/${item.content.id}`}>
                          <Button className="w-full font-mono text-sm">Continuar</Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Content */}
            {recommendedContent && recommendedContent.length > 0 && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-2xl font-serif font-bold">Recomendado para Você</h2>
                  <Link href="/dashboard/library">
                    <Button variant="outline" className="font-mono text-sm bg-transparent">
                      Ver Tudo
                    </Button>
                  </Link>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {recommendedContent.slice(0, 4).map((content: any) => (
                    <Card key={content.id}>
                      <CardHeader>
                        <div className="mb-2 flex items-center gap-2">
                          <Badge variant="secondary" className="font-mono text-xs">
                            {content.content_type}
                          </Badge>
                          {content.is_premium && (
                            <Badge variant="default" className="font-mono text-xs">
                              Premium
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="font-serif text-lg line-clamp-1">{content.title}</CardTitle>
                        <CardDescription className="font-mono text-sm line-clamp-2">
                          {content.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-3 flex items-center justify-between font-mono text-xs text-muted-foreground">
                          <span>
                            {content.accent?.flag_emoji} {content.accent?.name}
                          </span>
                          <span>{content.duration_minutes} min</span>
                        </div>
                        <Link href={`/dashboard/content/${content.id}`}>
                          <Button className="w-full font-mono text-sm bg-transparent" variant="outline">
                            Iniciar
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar: Active Quests */}
          <div className="space-y-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-serif font-bold">Missões Ativas</h3>
                <Link href="/dashboard/quests">
                  <Button variant="ghost" size="sm" className="font-mono text-xs">
                    Ver Todas
                  </Button>
                </Link>
              </div>
              {activeQuests && activeQuests.length > 0 ? (
                <div className="space-y-3">
                  {activeQuests.map((userQuest: any) => (
                    <Card key={userQuest.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">{userQuest.quest.icon}</div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="font-serif text-sm">{userQuest.quest.title}</CardTitle>
                            <CardDescription className="font-mono text-xs line-clamp-2">
                              {userQuest.quest.description}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span>
                              {userQuest.progress}/{userQuest.quest.requirement_value}
                            </span>
                            <span className="text-primary">+{userQuest.quest.xp_reward} XP</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full bg-primary transition-all"
                              style={{
                                width: `${Math.min((userQuest.progress / userQuest.quest.requirement_value) * 100, 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <Target className="mx-auto size-8 text-muted-foreground mb-2" />
                    <p className="font-mono text-sm text-muted-foreground">Nenhuma missão ativa</p>
                    <Link href="/dashboard/quests">
                      <Button variant="link" size="sm" className="mt-2 font-mono text-xs">
                        Explorar Missões
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
