"use client"

import { Home, Library, Trophy, BarChart3, Target, User, Users, Crown, LogOut, Settings } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ThemeToggle } from "@/components/theme-toggle"
import { SITE_CONFIG, getXPProgress, ROLE_BADGES, TIER_BADGES } from "@/lib/constants"
import { Badge } from "@/components/ui/badge"
import type { Profile } from "@/lib/types"

interface AppSidebarProps {
  profile: Profile
}

export function AppSidebar({ profile }: AppSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = "/"
  }

  const navItems = [
    { href: "/dashboard", label: "Início", icon: Home },
    { href: "/dashboard/library", label: "Biblioteca", icon: Library },
    { href: "/dashboard/quests", label: "Missões", icon: Target },
    { href: "/dashboard/badges", label: "Badges", icon: Trophy },
    { href: "/dashboard/leaderboard", label: "Ranking", icon: Users },
    { href: "/dashboard/stats", label: "Estatísticas", icon: BarChart3 },
    { href: "/dashboard/profile", label: "Perfil", icon: User },
  ]

  const initials =
    profile.full_name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() || profile.email[0].toUpperCase()

  const xpProgress = getXPProgress(profile.xp || 0, profile.level || 1)
  const roleBadge = ROLE_BADGES[profile.role]
  const tierBadge = TIER_BADGES[profile.subscription_tier]

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-xl font-serif font-bold text-sidebar-primary">{SITE_CONFIG.name}</span>
        </Link>
        <ThemeToggle />
      </div>

      {/* User Profile Card */}
      <div className="border-b border-sidebar-border p-4">
        <div className="flex items-start gap-3">
          <Avatar className="size-12">
            {profile.avatar_url && <AvatarImage src={profile.avatar_url || "/placeholder.svg"} />}
            <AvatarFallback className="font-mono text-sm">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-serif text-sm font-semibold truncate">{profile.full_name || "Estudante"}</p>
            <p className="font-mono text-xs text-sidebar-foreground/60 truncate">{profile.email}</p>
            <div className="mt-2 flex gap-1">
              <Badge className={`${roleBadge.color} font-mono text-[10px] px-1.5 py-0`}>{roleBadge.label}</Badge>
              {profile.subscription_tier !== "free" && (
                <Badge className={`${tierBadge.color} font-mono text-[10px] px-1.5 py-0`}>
                  <Crown className="size-2.5 mr-0.5" />
                  {tierBadge.label}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* XP Progress */}
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold">Nível {profile.level || 1}</span>
            <span className="font-mono text-xs text-sidebar-foreground/60">
              {xpProgress.current}/{xpProgress.needed} XP
            </span>
          </div>
          <Progress value={xpProgress.percentage} className="h-1.5" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item: typeof navItems[0]) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                size="sm"
                className="w-full justify-start gap-3 font-mono text-sm"
              >
                <Icon className="size-4" />
                {item.label}
              </Button>
            </Link>
          )
        })}

        {(profile.role === "admin" || profile.role === "head_admin") && (
          <>
            <div className="my-2 border-t border-sidebar-border" />
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="w-full justify-start gap-3 font-mono text-sm">
                <Settings className="size-4" />
                Painel Admin
              </Button>
            </Link>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start gap-3 font-mono text-sm text-destructive hover:text-destructive"
        >
          <LogOut className="size-4" />
          Sair
        </Button>
      </div>
    </aside>
  )
}
