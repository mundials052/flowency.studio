import type React from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, MessageCircle, Compass } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/theme-toggle"
import type { Profile } from "@/lib/types"

export default async function ExploreLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()

  if (!profile) redirect("/auth/login")

  const initials =
    profile.full_name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || profile.email[0].toUpperCase()

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-serif font-bold">Flowency Studio</span>
          </Link>

          {/* Center: Navigation */}
          <nav className="flex items-center gap-2">
            <Link href="/explore">
              <Button variant="ghost" size="sm" className="gap-2 font-mono">
                <Compass className="size-4" />
                Explorar
              </Button>
            </Link>
            <Link href="/explore/chat">
              <Button variant="ghost" size="sm" className="gap-2 font-mono">
                <MessageCircle className="size-4" />
                Chat
              </Button>
            </Link>
          </nav>

          {/* Right: Dashboard link and Avatar */}
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="gap-2 font-mono bg-transparent">
                <LayoutDashboard className="size-4" />
                Dashboard
              </Button>
            </Link>
            <ThemeToggle />
            <Link href="/dashboard/profile">
              <Avatar className="size-9 cursor-pointer ring-2 ring-primary/20 hover:ring-primary/40 transition-all">
                {profile.avatar_url && <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />}
                <AvatarFallback className="font-mono text-xs">{initials}</AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto py-8 px-4 max-w-7xl">{children}</main>
    </div>
  )
}
