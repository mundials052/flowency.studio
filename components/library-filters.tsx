"use client"

import { Switch } from "@/components/ui/switch"

import { useRouter, useSearchParams } from "next/navigation"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Lock } from "lucide-react"
import type { Accent, Platform, UserPreferences } from "@/lib/types"

interface LibraryFiltersProps {
  languages: string[]
  countries: string[]
  accents: Accent[]
  categories: string[]
  platforms: Platform[]
  contentTypes: string[]
  canUseAccentFilter: boolean
  canUseCategoryFilter: boolean
  canUseAdvancedFilters: boolean
  currentTier: string
  preferences: UserPreferences | null
}

export function LibraryFilters({
  languages,
  countries,
  accents,
  categories,
  platforms,
  contentTypes,
  canUseAccentFilter,
  canUseCategoryFilter,
  canUseAdvancedFilters,
  currentTier,
  preferences,
}: LibraryFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`?${params.toString()}`)
  }

  const toggleChildSafe = (checked: boolean) => {
    const params = new URLSearchParams(searchParams)
    if (checked) {
      params.set("childSafe", "true")
    } else {
      params.delete("childSafe")
    }
    router.push(`?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push("/dashboard/library")
  }

  const hasActiveFilters = Array.from(searchParams.keys()).length > 0

  return (
    <div className="space-y-4 p-6 bg-card rounded-lg border">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg font-semibold">Filtros</h3>
        {hasActiveFilters && (
          <Button onClick={clearFilters} variant="ghost" size="sm" className="font-mono text-xs">
            <X className="mr-1 h-3 w-3" />
            Limpar filtros
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Language Filter */}
        <div className="space-y-2">
          <Label className="font-mono text-xs">Idioma</Label>
          <Select
            value={searchParams.get("language") || "all"}
            onValueChange={(v) => updateFilter("language", v || null)}
          >
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todos os idiomas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os idiomas</SelectItem>
              {languages.map((lang: string) => (
                <SelectItem key={lang} value={lang}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Country Filter */}
        <div className="space-y-2">
          <Label className="font-mono text-xs">País</Label>
          <Select
            value={searchParams.get("country") || "all"}
            onValueChange={(v) => updateFilter("country", v || null)}
          >
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todos os países" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os países</SelectItem>
              {countries.map((country: string) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Accent Filter - Premium */}
        <div className="space-y-2">
          <Label className="font-mono text-xs flex items-center gap-2">
            Sotaque
            {!canUseAccentFilter && (
              <Badge variant="secondary" className="font-mono text-[10px]">
                <Lock className="mr-1 h-2 w-2" />
                Premium
              </Badge>
            )}
          </Label>
          <Select
            value={searchParams.get("accent") || "all"}
            onValueChange={(v) => updateFilter("accent", v || null)}
            disabled={!canUseAccentFilter}
          >
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todos os sotaques" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os sotaques</SelectItem>
              {accents.map((accent: any) => (
                <SelectItem key={accent.id} value={accent.id}>
                  {accent.flag_emoji} {accent.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Content Type Filter */}
        <div className="space-y-2">
          <Label className="font-mono text-xs">Tipo de Conteúdo</Label>
          <Select value={searchParams.get("type") || "all"} onValueChange={(v) => updateFilter("type", v || null)}>
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {contentTypes.map((type: string) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Category Filter - Premium */}
        <div className="space-y-2">
          <Label className="font-mono text-xs flex items-center gap-2">
            Categoria
            {!canUseCategoryFilter && (
              <Badge variant="secondary" className="font-mono text-[10px]">
                <Lock className="mr-1 h-2 w-2" />
                Premium
              </Badge>
            )}
          </Label>
          <Select
            value={searchParams.get("category") || "all"}
            onValueChange={(v) => updateFilter("category", v || null)}
            disabled={!canUseCategoryFilter}
          >
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((cat: string) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Platform Filter - Master */}
        <div className="space-y-2">
          <Label className="font-mono text-xs flex items-center gap-2">
            Plataforma
            {!canUseAdvancedFilters && (
              <Badge variant="secondary" className="font-mono text-[10px]">
                <Lock className="mr-1 h-2 w-2" />
                Master
              </Badge>
            )}
          </Label>
          <Select
            value={searchParams.get("platform") || "all"}
            onValueChange={(v) => updateFilter("platform", v || null)}
            disabled={!canUseAdvancedFilters}
          >
            <SelectTrigger className="font-mono text-sm">
              <SelectValue placeholder="Todas as plataformas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as plataformas</SelectItem>
              {platforms.map((platform: any) => (
                <SelectItem key={platform.id} value={platform.id}>
                  {platform.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Child Safe Toggle */}
        <div className="space-y-2">
          <Label className="font-mono text-xs">Apenas conteúdo infantil</Label>
          <div className="flex items-center space-x-2 h-10">
            <Switch
              id="child-safe"
              checked={searchParams.get("childSafe") === "true"}
              onCheckedChange={toggleChildSafe}
            />
            <Label htmlFor="child-safe" className="font-mono text-sm cursor-pointer">
              👶 Modo infantil
            </Label>
          </div>
        </div>
      </div>

      {currentTier === "basic" && (
        <div className="mt-4 p-3 bg-muted rounded border border-border">
          <p className="font-mono text-xs text-muted-foreground">
            💎 Upgrade para <strong>Accentia</strong> ou <strong>Master</strong> para desbloquear filtros por sotaque,
            categoria e plataforma
          </p>
        </div>
      )}
    </div>
  )
}
