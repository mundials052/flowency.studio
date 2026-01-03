import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { ContentEditForm } from "@/components/admin/content-edit-form"

export default async function EditContentPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "head_admin") redirect("/dashboard")

  const { data: content } = await supabase.from("content").select("*").eq("id", params.id).single()

  if (!content) {
    return <div>Conteúdo não encontrado</div>
  }

  const { data: accents } = await supabase.from("accents").select("*").order("name")

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold mb-8">Editar Conteúdo</h1>
        <ContentEditForm content={content} accents={accents || []} />
      </div>
    </div>
  )
}
