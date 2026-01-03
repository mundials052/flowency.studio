import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Profile } from "@/lib/types"

export default async function ContentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  const { data: content } = await supabase.from("content").select("*, accent:accent_id(*)").eq("id", id).single()

  if (!content) notFound()

  const isAdmin = profile.role === "admin" || profile.role === "head_admin"
  const hasAccess =
    isAdmin || !content.is_premium || (profile.subscription_tier !== "free" && profile.subscription_status === "active")

  // Check access
  // const hasAccess =
  //   !content.is_premium || (profile.subscription_tier !== "free" && profile.subscription_status === "active")

  // Get or create progress
  const { data: progress } = await supabase
    .from("user_progress")
    .select("*")
    .eq("user_id", user.id)
    .eq("content_id", id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav profile={profile} />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs capitalize">
              {content.content_type}
            </Badge>
            <Badge variant="outline" className="font-mono text-xs capitalize">
              {content.difficulty_level}
            </Badge>
            {content.is_premium && (
              <Badge variant="default" className="font-mono text-xs">
                Premium
              </Badge>
            )}
          </div>

          <h1 className="mb-4 text-4xl font-serif font-bold">{content.title}</h1>

          <div className="mb-6 flex items-center gap-4 font-mono text-sm text-muted-foreground">
            <span>
              {content.accent?.flag_emoji} {content.accent?.name}
            </span>
            <span>•</span>
            <span>{content.duration_minutes} minutos</span>
          </div>

          {!hasAccess ? (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="font-serif text-2xl">Conteúdo Premium</CardTitle>
                <CardDescription className="font-mono">
                  Este conteúdo está disponível apenas para assinantes. Atualize seu plano para acessar.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardDescription className="font-mono leading-relaxed">{content.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {progress && (
                  <div className="mb-6">
                    <div className="mb-2 flex items-center justify-between font-mono text-sm">
                      <span>Seu Progresso</span>
                      <span>{progress.progress_percentage}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${progress.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="rounded-lg bg-muted p-8 text-center font-mono">
                  <p className="text-sm text-muted-foreground">Conteúdo em desenvolvimento</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Em produção, aqui apareceria o player de vídeo, leitor de artigo ou player de podcast
                  </p>
                </div>

                {content.transcript && (
                  <div className="mt-6">
                    <h3 className="mb-3 font-serif text-xl font-bold">Transcrição</h3>
                    <p className="font-mono text-sm leading-relaxed text-muted-foreground">{content.transcript}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
