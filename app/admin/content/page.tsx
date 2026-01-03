import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Edit } from "lucide-react"

export default async function AdminContentPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "head_admin") redirect("/dashboard")

  const { data: content } = await supabase
    .from("content")
    .select("*, accent:accent_id(*)")
    .order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-serif font-bold">Gerenciar Conteúdo</h1>
            <p className="mt-2 font-mono text-muted-foreground">{content?.length || 0} conteúdos cadastrados</p>
          </div>
          <Link href="/admin/content/new">
            <Button className="gap-2 font-mono">
              <Plus className="size-4" />
              Novo Conteúdo
            </Button>
          </Link>
        </div>

        <div className="space-y-4">
          {content?.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <Badge variant="secondary" className="font-mono text-xs capitalize">
                      {item.content_type}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-xs capitalize">
                      {item.difficulty_level}
                    </Badge>
                    {item.is_premium && (
                      <Badge variant="default" className="font-mono text-xs">
                        Premium
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold">{item.title}</h3>
                  <p className="mt-1 font-mono text-sm text-muted-foreground line-clamp-1">{item.description}</p>
                  <div className="mt-2 flex items-center gap-4 font-mono text-xs text-muted-foreground">
                    <span>
                      {item.accent?.flag_emoji} {item.accent?.name}
                    </span>
                    <span>•</span>
                    <span>{item.duration_minutes} min</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/content/${item.id}/edit`}>
                    <Button variant="outline" size="sm" className="gap-2 font-mono text-xs bg-transparent">
                      <Edit className="size-3" />
                      Editar
                    </Button>
                  </Link>
                  {/* Remove the delete button for now */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
