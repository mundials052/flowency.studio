import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Profile } from "@/lib/types"

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) redirect("/dashboard")

  const { data: users } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Gerenciar Usuários</h1>
          <p className="mt-2 font-mono text-muted-foreground">{users?.length || 0} usuários cadastrados</p>
        </div>

        <div className="space-y-4">
          {users?.map((user: Profile) => {
            const initials =
              user.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || user.email[0].toUpperCase()

            return (
              <Card key={user.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarFallback className="font-mono text-sm">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-lg font-semibold">{user.full_name || "Sem nome"}</h3>
                        {user.is_admin && (
                          <Badge variant="default" className="font-mono text-xs">
                            Admin
                          </Badge>
                        )}
                      </div>
                      <p className="font-mono text-sm text-muted-foreground">{user.email}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-xs capitalize">
                          {user.subscription_tier}
                        </Badge>
                        <Badge
                          variant={user.subscription_status === "active" ? "default" : "secondary"}
                          className="font-mono text-xs capitalize"
                        >
                          {user.subscription_status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    Cadastrado em {new Date(user.created_at).toLocaleDateString("pt-BR")}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
