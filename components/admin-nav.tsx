"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, FileText, Globe, Award, Users, Settings, ArrowLeft } from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { SiteSetting } from "@/lib/types"

export function AdminNav() {
  const pathname = usePathname()
  const [siteName, setSiteName] = useState('Admin Panel')
  const [logoUrl, setLogoUrl] = useState('')
  const supabase = createClient()
  
  useEffect(() => {
    const fetchSiteSettings = async () => {
      const { data } = await supabase.from('site_settings').select('*')
      
      if (data) {
        const settingsMap: Record<string, string> = {}
        data.forEach((setting: SiteSetting) => {
          settingsMap[setting.setting_key] = setting.setting_value || ''
        })
        
        if (settingsMap['site_name']) {
          // Extrair apenas o primeiro nome para exibir no cabeçalho do admin
          const nameParts = settingsMap['site_name'].split(' ')
          setSiteName(`${nameParts[0]} Admin`)
        }
        if (settingsMap['logo_url']) setLogoUrl(settingsMap['logo_url'])
      }
    }
    
    fetchSiteSettings()
  }, [])

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/content", label: "Conteúdo", icon: FileText },
    { href: "/admin/accents", label: "Sotaques", icon: Globe },
    { href: "/admin/badges", label: "Badges", icon: Award },
    { href: "/admin/users", label: "Usuários", icon: Users },
    { href: "/admin/settings", label: "Configurações", icon: Settings },
  ]

  return (
    <nav className="border-b border-border bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={siteName} 
                className="h-8 w-8 object-contain"
              />
            ) : null}
            <span className="text-2xl font-serif font-bold text-primary">{siteName}</span>
          </div>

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

        <Link href="/dashboard">
          <Button variant="outline" size="sm" className="gap-2 font-mono text-sm bg-transparent">
            <ArrowLeft className="size-4" />
            Voltar ao Dashboard
          </Button>
        </Link>
      </div>
    </nav>
  )
}
