"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Home, Library, Trophy, BarChart3, Crown, LogOut } from "lucide-react"
import type { Profile } from "@/lib/types"
import { useState, useEffect } from "react"

interface DashboardNavProps {
  profile: Profile
}

export function DashboardNav({ profile }: DashboardNavProps) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  const [siteName, setSiteName] = useState('Flowency')
  const [logoUrl, setLogoUrl] = useState('')
  
  useEffect(() => {
    const fetchSiteSettings = async () => {
      const { data } = await supabase.from('site_settings').select('*')
      
      if (data) {
        const settingsMap: Record<string, string> = {}
        data.forEach(setting => {
          settingsMap[setting.setting_key] = setting.setting_value || ''
        })
        
        if (settingsMap['site_name']) {
          // Extrair apenas o primeiro nome para exibir no cabeçalho do dashboard
          const nameParts = settingsMap['site_name'].split(' ')
          setSiteName(nameParts[0])
        }
        if (settingsMap['logo_url']) setLogoUrl(settingsMap['logo_url'])
      }
    }
    
    fetchSiteSettings()
  }, [supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const navItems = [
    { href: "/dashboard", label: "Início", icon: Home },
    { href: "/dashboard/library", label: "Biblioteca", icon: Library },
    { href: "/dashboard/badges", label: "Badges", icon: Trophy },
    { href: "/dashboard/stats", label: "Estatísticas", icon: BarChart3 },
  ]

  const initials =
    profile.full_name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() || profile.email[0].toUpperCase()

  return (
    <nav className="border-b border-border bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={siteName} 
                className="h-8 w-8 object-contain"
              />
            ) : null}
            <span className="text-2xl font-serif font-bold text-primary">{siteName}</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item: typeof navItems[0]) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button variant={isActive ? "secondary" : "ghost"} size="sm" className="gap-2 font-mono text-sm">
                    <Icon className="size-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {profile.subscription_tier !== "free" && profile.subscription_status === "active" && (
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1">
              <Crown className="size-4 text-primary" />
              <span className="font-mono text-xs font-semibold uppercase text-primary">
                {profile.subscription_tier}
              </span>
            </div>
          )}

          {profile.is_admin && (
            <Link href="/admin">
              <Button variant="outline" size="sm" className="font-mono text-xs bg-transparent">
                Admin
              </Button>
            </Link>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative size-10 rounded-full">
                <Avatar>
                  <AvatarFallback className="font-mono text-sm">{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-mono">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold">{profile.full_name || "Usuário"}</p>
                  <p className="text-xs text-muted-foreground">{profile.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="font-mono text-sm">
                <LogOut className="mr-2 size-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}
