import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Profile } from "@/lib/types"
import { LibraryFilters } from "@/components/library-filters"

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  const { data: preferences } = await supabase.from("user_preferences").select("*").eq("user_id", user.id).maybeSingle()

  // Get filter params
  const language = searchParams.language as string | undefined
  const country = searchParams.country as string | undefined
  const accent = searchParams.accent as string | undefined
  const category = searchParams.category as string | undefined
  const platform = searchParams.platform as string | undefined
  const childSafe = searchParams.childSafe === "true"
  const contentType = searchParams.type as string | undefined

  // Build query
  let query = supabase.from("content").select("*, accent:accent_id(*), platform:platform_id(*)").order("created_at", {
    ascending: false,
  })

  // Apply filters
  if (language) query = query.eq("language", language)
  if (country) query = query.eq("country", country)
  if (accent) query = query.eq("accent_id", accent)
  if (category) query = query.eq("content_category", category)
  if (platform) query = query.eq("platform_id", platform)
  if (childSafe) query = query.eq("is_child_safe", true)
  if (contentType) query = query.eq("content_type", contentType)

  const { data: allContent } = await query

  // Fetch filter options
  const { data: accents } = await supabase.from("accents").select("*").order("name")
  const { data: platforms } = await supabase.from("platforms").select("*").order("name")

  // Get unique languages and countries from content
  const { data: contentMetadata } = await supabase
    .from("content")
    .select("language, country, content_category, content_type")

  const languages = [...new Set(contentMetadata?.map((c) => c.language).filter(Boolean))]
  const countries = [...new Set(contentMetadata?.map((c) => c.country).filter(Boolean))]
  const categories = [...new Set(contentMetadata?.map((c) => c.content_category).filter(Boolean))]
  const contentTypes = [...new Set(contentMetadata?.map((c) => c.content_type).filter(Boolean))]

  // Check tier limits
  const canUseAccentFilter = profile.subscription_tier !== "basic"
  const canUseCategoryFilter = profile.subscription_tier !== "basic"
  const canUseAdvancedFilters = profile.subscription_tier === "master"

  // Filter content based on subscription
  const hasAccess = (content: any) => {
    if (!content.is_premium) return true
    return profile.subscription_tier !== "basic" && profile.subscription_status === "active"
  }

  const accessibleContent = allContent?.filter(hasAccess) || []

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Biblioteca de Conteúdo</h1>
          <p className="mt-2 font-mono text-muted-foreground">
            Descubra conteúdo cultural autêntico de criadores originais
          </p>
        </div>

        <LibraryFilters
          languages={languages}
          countries={countries}
          accents={accents || []}
          categories={categories}
          platforms={platforms || []}
          contentTypes={contentTypes}
          canUseAccentFilter={canUseAccentFilter}
          canUseCategoryFilter={canUseCategoryFilter}
          canUseAdvancedFilters={canUseAdvancedFilters}
          currentTier={profile.subscription_tier}
          preferences={preferences}
        />

        <div className="mt-8">
          <p className="mb-4 font-mono text-sm text-muted-foreground">
            {accessibleContent.length} {accessibleContent.length === 1 ? "resultado" : "resultados"}
          </p>

          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {accessibleContent.map((item) => (
              <Card key={item.id} className="flex flex-col hover:border-primary transition-colors">
                <CardHeader>
                  <div className="mb-2 flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" className="font-mono text-xs capitalize">
                      {item.difficulty_level || "Todos"}
                    </Badge>
                    {item.is_premium && (
                      <Badge variant="default" className="font-mono text-xs">
                        Premium
                      </Badge>
                    )}
                    {item.is_child_safe && (
                      <Badge variant="outline" className="font-mono text-xs">
                        👶 Infantil
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="font-serif text-base line-clamp-2">{item.title}</CardTitle>
                  <CardDescription className="font-mono text-xs line-clamp-2">{item.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                      <span>
                        {item.accent?.flag_emoji} {item.accent?.name?.split("-")[0]}
                      </span>
                      <span>{item.duration_minutes} min</span>
                    </div>
                    {item.creator_name && (
                      <p className="font-mono text-xs text-muted-foreground">Por: {item.creator_name}</p>
                    )}
                    {item.platform && (
                      <p className="font-mono text-xs text-muted-foreground">📺 {item.platform.name}</p>
                    )}
                  </div>
                  {item.cultural_note && (
                    <p className="font-mono text-xs italic text-muted-foreground border-l-2 border-accent pl-2">
                      💡 {item.cultural_note}
                    </p>
                  )}
                  <Link href={`/dashboard/content/${item.id}`}>
                    <Button className="w-full font-mono text-sm bg-transparent" variant="outline" size="sm">
                      Ver detalhes
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {accessibleContent.length === 0 && (
            <Card className="p-12 text-center">
              <p className="font-mono text-muted-foreground">Nenhum conteúdo encontrado com esses filtros.</p>
              <p className="font-mono text-sm text-muted-foreground mt-2">Tente ajustar os filtros acima.</p>
            </Card>
          )}
        </div>

        {profile.subscription_tier === "basic" && (
          <Card className="mt-8 border-2 border-primary">
            <CardHeader>
              <CardTitle className="font-serif text-2xl">Desbloqueie Filtros Avançados</CardTitle>
              <CardDescription className="font-mono">
                Faça upgrade para Flowency Accentia ou Master para filtrar por sotaques, categorias e muito mais
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/#pricing">
                <Button className="font-mono">Ver Planos</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
