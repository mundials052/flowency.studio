import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2 } from "lucide-react"

export default async function AdminBadgesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) redirect("/dashboard")

  const { data: badges } = await supabase.from("badges").select("*").order("requirement_value")

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Gerenciar Badges</h1>
          <p className="mt-2 font-mono text-muted-foreground">{badges?.length || 0} badges cadastradas</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {badges?.map((badge) => (
            <Card key={badge.id}>
              <CardContent className="p-4">
                <div className="mb-3 text-center text-5xl">{badge.icon_url || "🏆"}</div>
                <h3 className="text-center font-serif text-lg font-semibold">{badge.name}</h3>
                <p className="mt-1 text-center font-mono text-xs leading-relaxed text-muted-foreground">
                  {badge.description}
                </p>
                <div className="mt-3 flex justify-center">
                  <Badge variant="secondary" className="font-mono text-xs capitalize">
                    {badge.requirement_type.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-2 text-center font-mono text-xs font-semibold">Requisito: {badge.requirement_value}</p>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 gap-2 font-mono text-xs bg-transparent">
                    <Edit className="size-3" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 font-mono text-xs text-destructive bg-transparent"
                  >
                    <Trash2 className="size-3" />
                    Excluir
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
