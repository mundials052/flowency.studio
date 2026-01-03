"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { AdminNav } from "@/components/admin-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Accent } from "@/lib/types"

export default function NewContentPage() {
  const router = useRouter()
  const supabase = createClient()
  const [accents, setAccents] = useState<Accent[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content_type: "article",
    accent_id: "",
    difficulty_level: "beginner",
    duration_minutes: 0,
    is_premium: false,
  })

  useEffect(() => {
    const fetchAccents = async () => {
      const { data } = await supabase.from("accents").select("*").order("name")
      if (data) setAccents(data)
    }
    fetchAccents()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.from("content").insert([formData])
      if (error) throw error
      router.push("/admin/content")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar conteúdo")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminNav />

      <div className="container mx-auto max-w-2xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold">Novo Conteúdo</h1>
          <p className="mt-2 font-mono text-muted-foreground">Adicione novo conteúdo à plataforma</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Informações do Conteúdo</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="font-mono">
                  Título
                </Label>
                <Input
                  id="title"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="font-mono"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="font-mono">
                  Descrição
                </Label>
                <Textarea
                  id="description"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="font-mono"
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="content_type" className="font-mono">
                    Tipo de Conteúdo
                  </Label>
                  <Select
                    value={formData.content_type}
                    onValueChange={(v) => setFormData({ ...formData, content_type: v })}
                  >
                    <SelectTrigger className="font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="article" className="font-mono">
                        Artigo
                      </SelectItem>
                      <SelectItem value="video" className="font-mono">
                        Vídeo
                      </SelectItem>
                      <SelectItem value="podcast" className="font-mono">
                        Podcast
                      </SelectItem>
                      <SelectItem value="exercise" className="font-mono">
                        Exercício
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty_level" className="font-mono">
                    Nível de Dificuldade
                  </Label>
                  <Select
                    value={formData.difficulty_level}
                    onValueChange={(v) => setFormData({ ...formData, difficulty_level: v })}
                  >
                    <SelectTrigger className="font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner" className="font-mono">
                        Iniciante
                      </SelectItem>
                      <SelectItem value="intermediate" className="font-mono">
                        Intermediário
                      </SelectItem>
                      <SelectItem value="advanced" className="font-mono">
                        Avançado
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="accent_id" className="font-mono">
                    Sotaque
                  </Label>
                  <Select value={formData.accent_id} onValueChange={(v) => setFormData({ ...formData, accent_id: v })}>
                    <SelectTrigger className="font-mono">
                      <SelectValue placeholder="Selecione um sotaque" />
                    </SelectTrigger>
                    <SelectContent>
                      {accents.map((accent) => (
                        <SelectItem key={accent.id} value={accent.id} className="font-mono">
                          {accent.flag_emoji} {accent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration_minutes" className="font-mono">
                    Duração (minutos)
                  </Label>
                  <Input
                    id="duration_minutes"
                    type="number"
                    required
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: Number.parseInt(e.target.value) })}
                    className="font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="is_premium" className="font-mono">
                    Conteúdo Premium
                  </Label>
                  <p className="font-mono text-xs text-muted-foreground">
                    Marcar como premium restringe acesso apenas a assinantes
                  </p>
                </div>
                <Switch
                  id="is_premium"
                  checked={formData.is_premium}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_premium: checked })}
                />
              </div>

              {error && <p className="font-mono text-sm text-destructive">{error}</p>}

              <div className="flex gap-4">
                <Button type="submit" disabled={isLoading} className="font-mono">
                  {isLoading ? "Criando..." : "Criar Conteúdo"}
                </Button>
                <Button type="button" variant="outline" onClick={() => router.back()} className="font-mono">
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
