"use client"

import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function Navigation() {
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [siteName, setSiteName] = useState('Flowency Studio')
  const [logoUrl, setLogoUrl] = useState('')
  
  useEffect(() => {
    const fetchSiteSettings = async () => {
      const supabase = createClient()
      
      const { data } = await supabase.from('site_settings').select('*')
      
      if (data) {
        const settingsMap: Record<string, string> = {}
        data.forEach(setting => {
          settingsMap[setting.setting_key] = setting.setting_value || ''
        })
        
        if (settingsMap['site_name']) setSiteName(settingsMap['site_name'])
        if (settingsMap['logo_url']) setLogoUrl(settingsMap['logo_url'])
      }
    }
    
    fetchSiteSettings()
  }, [])

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt={siteName} 
              className="h-8 w-8 object-contain"
            />
          ) : (
            <span className="text-2xl font-serif font-bold text-primary">{siteName}</span>
          )}
        </Link>

        <div className="flex items-center gap-4">
          {isHome && (
            <Link href="#pricing">
              <Button variant="ghost" className="font-mono text-sm">
                Preços
              </Button>
            </Link>
          )}
          <ThemeToggle />
          <Link href="/auth/login">
            <Button variant="ghost" className="font-mono text-sm">
              Entrar
            </Button>
          </Link>
          <Link href="/auth/signup">
            <Button className="font-mono text-sm">Começar Grátis</Button>
          </Link>
        </div>
      </div>
    </nav>
  )
}
