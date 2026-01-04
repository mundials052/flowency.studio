"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, Share2 } from "lucide-react"
import type { Profile, UserStats } from "@/lib/types"

interface RetrospectiveButtonProps {
  profile: Profile
  stats: UserStats | null
  badges: number
}

export function RetrospectiveButton({ profile, stats, badges }: RetrospectiveButtonProps) {
  const [open, setOpen] = useState(false)

  const initials =
    profile.full_name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() || "?"

  const generateRetrospective = (period: "weekly" | "monthly" | "annual") => {
    const now = new Date()
    let periodLabel = ""
    let periodData = {
      content: 0,
      xp: 0,
      streak: 0,
      time: 0,
    }

    switch (period) {
      case "weekly":
        periodLabel = "Última Semana"
        periodData = {
          content: Math.floor((stats?.total_content_completed || 0) * 0.1),
          xp: Math.floor((profile.xp || 0) * 0.05),
          streak: Math.min(stats?.current_streak_days || 0, 7),
          time: Math.floor((stats?.total_time_spent_minutes || 0) * 0.1),
        }
        break
      case "monthly":
        periodLabel = "Último Mês"
        periodData = {
          content: Math.floor((stats?.total_content_completed || 0) * 0.3),
          xp: Math.floor((profile.xp || 0) * 0.15),
          streak: Math.min(stats?.current_streak_days || 0, 30),
          time: Math.floor((stats?.total_time_spent_minutes || 0) * 0.3),
        }
        break
      case "annual":
        periodLabel = new Date().getFullYear().toString()
        periodData = {
          content: stats?.total_content_completed || 0,
          xp: profile.xp || 0,
          streak: stats?.longest_streak_days || 0,
          time: stats?.total_time_spent_minutes || 0,
        }
        break
    }

    return { periodLabel, periodData }
  }

  const handleShare = (period: string) => {
    const data =
      period === "weekly"
        ? generateRetrospective("weekly")
        : period === "monthly"
          ? generateRetrospective("monthly")
          : generateRetrospective("annual")

    const text = `Minha retrospectiva ${data.periodLabel} no Flowency Studio!

📚 ${data.periodData.content} conteúdos
✨ ${data.periodData.xp.toLocaleString()} XP
🔥 ${data.periodData.streak} dias seguidos
⏱️ ${Math.floor(data.periodData.time / 60)}h estudando

#FlowencyStudio #AprendizadoDeIdiomas`

    if (navigator.share) {
      navigator.share({
        title: "Minha Retrospectiva Flowency",
        text: text,
        url: window.location.origin,
      })
    } else {
      navigator.clipboard.writeText(text)
      alert("Texto copiado! Cole no Instagram para compartilhar.")
    }
  }

  const weekly = generateRetrospective("weekly")
  const monthly = generateRetrospective("monthly")
  const annual = generateRetrospective("annual")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 font-mono text-xs bg-transparent">
          <Calendar className="size-3" />
          Retrospectiva
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Sua Retrospectiva Flowency</DialogTitle>
          <DialogDescription className="font-mono text-sm">Compartilhe sua jornada de aprendizado</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="weekly" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="weekly" className="font-mono text-xs">
              Semanal
            </TabsTrigger>
            <TabsTrigger value="monthly" className="font-mono text-xs">
              Mensal
            </TabsTrigger>
            <TabsTrigger value="annual" className="font-mono text-xs">
              Anual
            </TabsTrigger>
          </TabsList>

          {["weekly", "monthly", "annual"].map((period: string) => {
            const data = period === "weekly" ? weekly : period === "monthly" ? monthly : annual
            return (
              <TabsContent key={period} value={period} className="space-y-4">
                <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-2">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Avatar className="size-12">
                        {profile.avatar_url && <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />}
                        <AvatarFallback className="font-mono">{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-serif text-lg font-bold">{profile.full_name || "Estudante"}</h3>
                        <p className="font-mono text-xs text-muted-foreground">@flowency.studio</p>
                      </div>
                    </div>

                    <div className="bg-background/80 rounded-lg p-6 space-y-4">
                      <div className="text-center mb-4">
                        <h4 className="font-serif text-2xl font-bold text-primary">{data.periodLabel}</h4>
                        <p className="font-mono text-sm text-muted-foreground">Minha Jornada no Flowency Studio</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-card rounded-lg">
                          <p className="font-serif text-3xl font-bold text-primary">{data.periodData.content}</p>
                          <p className="font-mono text-xs text-muted-foreground">Conteúdos</p>
                        </div>
                        <div className="text-center p-3 bg-card rounded-lg">
                          <p className="font-serif text-3xl font-bold text-primary">
                            {data.periodData.xp.toLocaleString()}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">XP Ganho</p>
                        </div>
                        <div className="text-center p-3 bg-card rounded-lg">
                          <p className="font-serif text-3xl font-bold text-primary">{data.periodData.streak}</p>
                          <p className="font-mono text-xs text-muted-foreground">Dias Seguidos</p>
                        </div>
                        <div className="text-center p-3 bg-card rounded-lg">
                          <p className="font-serif text-3xl font-bold text-primary">
                            {Math.floor(data.periodData.time / 60)}h
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">Estudando</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-4 border-t">
                        <div className="text-center">
                          <p className="font-serif text-xl font-bold text-primary">{badges}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">Badges</p>
                        </div>
                        <div className="text-center">
                          <p className="font-serif text-xl font-bold text-primary">{profile.level || 1}</p>
                          <p className="font-mono text-[10px] text-muted-foreground">Nível</p>
                        </div>
                        <div className="text-center">
                          <p className="font-serif text-xl font-bold text-primary">
                            {stats?.languages_explored?.length || 0}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">Idiomas</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-center">
                      <p className="font-mono text-xs text-muted-foreground">flowency.studio 🌐</p>
                    </div>
                  </CardContent>
                </Card>

                <Button onClick={() => handleShare(period)} className="w-full gap-2 font-mono text-sm">
                  <Share2 className="size-4" />
                  Compartilhar Retrospectiva
                </Button>
              </TabsContent>
            )
          })}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
