import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SiteSettingsForm } from "@/components/site-settings-form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Upload, Save } from "lucide-react"

export default async function SiteSettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "admin" && profile?.role !== "head_admin") redirect("/dashboard")

  // Pegar as configurações atuais do site
  const { data: settings } = await supabase.from("site_settings").select("*")
    
  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
        
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Configurações do Site</h1>
          <p className="mt-2 font-mono text-muted-foreground">Gerencie as configurações gerais do site</p>
        </div>
          
        <SiteSettingsForm initialSettings={settings || []} />
      </div>
    </div>
  )
}