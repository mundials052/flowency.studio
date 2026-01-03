import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { Button } from "@/components/ui/button"
import { Compass } from "lucide-react"
import Link from "next/link"
import type { Profile } from "@/lib/types"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()

  if (!profile) redirect("/auth/login")

  return (
    <div className="flex h-screen overflow-hidden">
      <AppSidebar profile={profile} />
      <main className="flex-1 overflow-y-auto relative">
        <div className="fixed top-4 right-4 z-50">
          <Link href="/explore">
            <Button size="sm" className="gap-2 font-mono shadow-lg">
              <Compass className="size-4" />
              Explorar
            </Button>
          </Link>
        </div>
        {children}
      </main>
    </div>
  )
}
