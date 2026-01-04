"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { createClient } from "@/lib/supabase/client"
import { Loader2 } from "lucide-react"

export function ContentEditForm({ content, accents }: { content: any; accents: any[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: content.title || "",
    description: content.description || "",
    content_type: content.content_type || "article",
    difficulty_level: content.difficulty_level || "beginner",
    duration_minutes: content.duration_minutes || 0,
    accent_id: content.accent_id || "",
    is_premium: content.is_premium || false,
    external_url: content.external_url || "",
    language: content.language || "English",
    country: content.country || "",
    content_category: content.content_category || "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from("content").update(formData).eq("id", content.id)

    if (error) {
      console.error("Erro ao atualizar:", error)
      alert("Erro ao atualizar conteúdo")
    } else {
      alert("Conteúdo atualizado com sucesso!")
      router.push("/admin/content")
      router.refresh()
    }

    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir este conteúdo?")) return

    setLoading(true)
    const { error } = await supabase.from("content").delete().eq("id", content.id)

    if (error) {
      console.error("Erro ao excluir:", error)
      alert("Erro ao excluir conteúdo")
    } else {
      alert("Conteúdo excluído com sucesso!")
      router.push("/admin/content")
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content_type">Tipo de Conteúdo *</Label>
              <Select
                value={formData.content_type}
                onValueChange={(value) => setFormData({ ...formData, content_type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="article">Artigo</SelectItem>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="podcast">Podcast</SelectItem>
                  <SelectItem value="audio">Áudio</SelectItem>
                  <SelectItem value="exercise">Exercício</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="difficulty_level">Nível *</Label>
              <Select
                value={formData.difficulty_level}
                onValueChange={(value) => setFormData({ ...formData, difficulty_level: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Iniciante</SelectItem>
                  <SelectItem value="intermediate">Intermediário</SelectItem>
                  <SelectItem value="advanced">Avançado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accent_id">Sotaque *</Label>
              <Select
                value={formData.accent_id}
                onValueChange={(value) => setFormData({ ...formData, accent_id: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {accents.map((accent: any) => (
                    <SelectItem key={accent.id} value={accent.id}>
                      {accent.flag_emoji} {accent.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Idioma *</Label>
              <Input
                id="language"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">País</Label>
              <Input
                id="country"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration_minutes">Duração (minutos) *</Label>
              <Input
                id="duration_minutes"
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: Number.parseInt(e.target.value) })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content_category">Categoria</Label>
              <Input
                id="content_category"
                value={formData.content_category}
                onChange={(e) => setFormData({ ...formData, content_category: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="external_url">URL Externa *</Label>
            <Input
              id="external_url"
              type="url"
              value={formData.external_url}
              onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_premium"
              checked={formData.is_premium}
              onCheckedChange={(checked) => setFormData({ ...formData, is_premium: checked })}
            />
            <Label htmlFor="is_premium">Conteúdo Premium</Label>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="font-mono">
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Salvar Alterações
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
              className="font-mono"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="font-mono ml-auto"
            >
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Excluir Conteúdo
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
