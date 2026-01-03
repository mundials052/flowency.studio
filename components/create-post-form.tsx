"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"

export function CreatePostForm({ userId }: { userId: string }) {
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || isSubmitting) return

    setIsSubmitting(true)
    const supabase = createBrowserClient()

    const { error } = await supabase.from("user_posts").insert({
      user_id: userId,
      content: content.trim(),
      media_urls: [],
    })

    if (!error) {
      setContent("")
      router.refresh()
    }

    setIsSubmitting(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-lg">Compartilhe sua jornada</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="O que você está aprendendo hoje?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="font-mono text-sm min-h-[100px]"
            maxLength={1000}
          />
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-muted-foreground">{content.length}/1000</p>
            <Button type="submit" disabled={!content.trim() || isSubmitting} className="font-mono">
              {isSubmitting ? "Publicando..." : "Publicar"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
