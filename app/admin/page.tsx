import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Globe, Award, Users } from "lucide-react"

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single()

  if (!profile?.is_admin) redirect("/dashboard")

  // Get counts
  const { count: contentCount } = await supabase.from("content").select("*", { count: "exact", head: true })
  const { count: accentCount } = await supabase.from("accents").select("*", { count: "exact", head: true })
  const { count: badgeCount } = await supabase.from("badges").select("*", { count: "exact", head: true })
  const { count: userCount } = await supabase.from("profiles").select("*", { count: "exact", head: true })

  const stats = [
    { title: "Total de Conteúdos", value: contentCount || 0, icon: FileText, href: "/admin/content" },
    { title: "Sotaques Cadastrados", value: accentCount || 0, icon: Globe, href: "/admin/accents" },
    { title: "Badges Criadas", value: badgeCount || 0, icon: Award, href: "/admin/badges" },
    { title: "Usuários Registrados", value: userCount || 0, icon: Users, href: "/admin/users" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Admin Dashboard</h1>
          <p className="mt-2 font-mono text-muted-foreground">Gerencie todo o conteúdo da plataforma</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader>
                  <CardDescription className="flex items-center gap-2 font-mono text-xs">
                    <Icon className="size-4" />
                    {stat.title}
                  </CardDescription>
                  <CardTitle className="font-serif text-4xl">{stat.value}</CardTitle>
                </CardHeader>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
