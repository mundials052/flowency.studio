import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Target, Zap, Calendar, Trophy, CheckCircle2 } from "lucide-react"

export default async function QuestsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  // Get all active quests
  const { data: allQuests } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .order("difficulty", { ascending: true })

  // Get user's quest progress
  const { data: userQuests } = await supabase.from("user_quests").select("*").eq("user_id", user.id)

  // Combine data
  const questsWithProgress = allQuests?.map((quest) => {
    const userQuest = userQuests?.find((uq) => uq.quest_id === quest.id)
    return {
      ...quest,
      userProgress: userQuest?.progress || 0,
      completed: userQuest?.completed || false,
      claimed: userQuest?.claimed || false,
      userQuestId: userQuest?.id,
    }
  })

  const dailyQuests = questsWithProgress?.filter((q) => q.quest_type === "daily") || []
  const weeklyQuests = questsWithProgress?.filter((q) => q.quest_type === "weekly") || []
  const achievementQuests = questsWithProgress?.filter((q) => q.quest_type === "achievement") || []
  const completedQuests = questsWithProgress?.filter((q) => q.completed) || []

  const difficultyColors = {
    easy: "bg-green-500/10 text-green-500",
    medium: "bg-yellow-500/10 text-yellow-500",
    hard: "bg-red-500/10 text-red-500",
  }

  const typeIcons = {
    daily: Calendar,
    weekly: Zap,
    achievement: Trophy,
    special: Target,
  }

  const QuestCard = ({ quest }: { quest: any }) => {
    const Icon = typeIcons[quest.quest_type as keyof typeof typeIcons]
    const progress = (quest.userProgress / quest.requirement_value) * 100

    return (
      <Card className={quest.completed ? "opacity-60" : ""}>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="text-3xl">{quest.icon || "🎯"}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <CardTitle className="font-serif text-lg">{quest.title}</CardTitle>
                {quest.completed && <CheckCircle2 className="size-5 text-primary shrink-0" />}
              </div>
              <CardDescription className="font-mono text-sm">{quest.description}</CardDescription>
              <div className="flex gap-2 mt-3">
                <Badge
                  className={`${difficultyColors[quest.difficulty as keyof typeof difficultyColors]} font-mono text-xs`}
                >
                  {quest.difficulty}
                </Badge>
                <Badge variant="outline" className="font-mono text-xs">
                  <Icon className="size-3 mr-1" />
                  {quest.quest_type}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span>
                  Progresso: {quest.userProgress}/{quest.requirement_value}
                </span>
                <span className="text-primary font-semibold">+{quest.xp_reward} XP</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>
            {quest.completed && !quest.claimed && (
              <Button className="w-full font-mono text-sm">Resgatar Recompensa</Button>
            )}
            {quest.completed && quest.claimed && (
              <Button disabled className="w-full font-mono text-sm">
                Concluída
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Missões e Desafios</h1>
          <p className="mt-2 font-mono text-muted-foreground">Complete missões para ganhar XP e subir de nível</p>
        </div>

        {/* Stats Overview */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="font-mono text-xs">Total de Missões</CardDescription>
              <CardTitle className="font-serif text-3xl">{questsWithProgress?.length || 0}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="font-mono text-xs">Concluídas</CardDescription>
              <CardTitle className="font-serif text-3xl">{completedQuests.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="font-mono text-xs">Em Progresso</CardDescription>
              <CardTitle className="font-serif text-3xl">
                {questsWithProgress?.filter((q) => !q.completed && q.userProgress > 0).length || 0}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription className="font-mono text-xs">XP Disponível</CardDescription>
              <CardTitle className="font-serif text-3xl">
                {questsWithProgress?.filter((q) => !q.completed).reduce((sum, q) => sum + q.xp_reward, 0) || 0}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Quest Categories */}
        <Tabs defaultValue="daily" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-4 font-mono">
            <TabsTrigger value="daily">Diárias</TabsTrigger>
            <TabsTrigger value="weekly">Semanais</TabsTrigger>
            <TabsTrigger value="achievements">Conquistas</TabsTrigger>
            <TabsTrigger value="completed">Concluídas</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-4">
            {dailyQuests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {dailyQuests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="mx-auto size-12 text-muted-foreground mb-3" />
                  <p className="font-mono text-sm text-muted-foreground">Nenhuma missão diária disponível</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="weekly" className="space-y-4">
            {weeklyQuests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {weeklyQuests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Zap className="mx-auto size-12 text-muted-foreground mb-3" />
                  <p className="font-mono text-sm text-muted-foreground">Nenhuma missão semanal disponível</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            {achievementQuests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {achievementQuests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Trophy className="mx-auto size-12 text-muted-foreground mb-3" />
                  <p className="font-mono text-sm text-muted-foreground">Nenhuma conquista disponível</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedQuests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {completedQuests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle2 className="mx-auto size-12 text-muted-foreground mb-3" />
                  <p className="font-mono text-sm text-muted-foreground">Você ainda não completou nenhuma missão</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
