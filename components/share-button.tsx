"use client"

import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ShareButton({ postId }: { postId: string }) {
  const handleShare = async () => {
    const url = `${window.location.origin}/explore/post/${postId}`
    if (navigator.share) {
      await navigator.share({
        title: "Veja esta publicação",
        url,
      })
    } else {
      await navigator.clipboard.writeText(url)
      alert("Link copiado!")
    }
  }

  return (
    <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs" onClick={handleShare}>
      <Share2 className="size-4" />
      Compartilhar
    </Button>
  )
}
