import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, BookOpen, Flame, TrendingUp, Trophy, Target } from "lucide-react"
import type { Profile, UserStats } from "@/lib/types"

export default async function StatsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  const { data: stats } = await supabase.from("user_stats").select("*").eq("user_id", user.id).single<UserStats>()

  const { count: progressCount } = await supabase
    .from("user_progress")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  const { count: badgesCount } = await supabase
    .from("user_badges")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  const totalHours = Math.floor((stats?.total_time_spent_minutes || 0) / 60)
  const totalMinutes = (stats?.total_time_spent_minutes || 0) % 60

  const statsCards = [
    {
      title: "Tempo Total de Estudo",
      value: `${totalHours}h ${totalMinutes}m`,
      description: "Tempo investido aprendendo",
      icon: Clock,
    },
    {
      title: "Conteúdos Concluídos",
      value: stats?.total_content_completed || 0,
      description: "Lições finalizadas",
      icon: BookOpen,
    },
    {
      title: "Sequência Atual",
      value: `${stats?.current_streak_days || 0} dias`,
      description: "Continue estudando diariamente",
      icon: Flame,
    },
    {
      title: "Melhor Sequência",
      value: `${stats?.longest_streak_days || 0} dias`,
      description: "Seu recorde pessoal",
      icon: TrendingUp,
    },
    {
      title: "Badges Conquistadas",
      value: badgesCount?.count || 0,
      description: "Conquistas desbloqueadas",
      icon: Trophy,
    },
    {
      title: "Conteúdos Iniciados",
      value: progressCount?.count || 0,
      description: "Total de materiais acessados",
      icon: Target,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav profile={profile} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Suas Estatísticas</h1>
          <p className="mt-2 font-mono text-muted-foreground">Acompanhe sua evolução e progresso</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {statsCards.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader>
                  <CardDescription className="flex items-center gap-2 font-mono text-xs">
                    <Icon className="size-4" />
                    {stat.title}
                  </CardDescription>
                  <CardTitle className="font-serif text-4xl">{stat.value}</CardTitle>
                  <CardDescription className="font-mono text-xs">{stat.description}</CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </div>

        {stats?.last_activity_date && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="font-serif">Última Atividade</CardTitle>
              <CardDescription className="font-mono">
                {new Date(stats.last_activity_date).toLocaleDateString("pt-BR", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  )
}
