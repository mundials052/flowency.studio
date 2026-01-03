import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"

export default async function AdminAccentsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) redirect("/dashboard")

  const { data: accents } = await supabase.from("accents").select("*").order("name")

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Gerenciar Sotaques</h1>
          <p className="mt-2 font-mono text-muted-foreground">{accents?.length || 0} sotaques cadastrados</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accents?.map((accent) => (
            <Card key={accent.id}>
              <CardContent className="p-4">
                <div className="mb-3 text-center text-4xl">{accent.flag_emoji}</div>
                <h3 className="text-center font-serif text-lg font-semibold">{accent.name}</h3>
                <p className="mt-1 text-center font-mono text-xs text-muted-foreground">{accent.region}</p>
                <p className="mt-1 text-center font-mono text-xs text-muted-foreground">{accent.language}</p>
                {accent.description && (
                  <p className="mt-2 text-center font-mono text-xs leading-relaxed text-muted-foreground line-clamp-2">
                    {accent.description}
                  </p>
                )}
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
