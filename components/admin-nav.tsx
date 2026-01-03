"use client"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, FileText, Globe, Award, Users, ArrowLeft } from "lucide-react"

export function AdminNav() {
  const pathname = usePathname()

  const navItems = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/content", label: "Conteúdo", icon: FileText },
    { href: "/admin/accents", label: "Sotaques", icon: Globe },
    { href: "/admin/badges", label: "Badges", icon: Award },
    { href: "/admin/users", label: "Usuários", icon: Users },
  ]

  return (
    <nav className="border-b border-border bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-primary">Admin Panel</span>
          </div>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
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
