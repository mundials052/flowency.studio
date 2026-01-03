"use client"

import { Button } from "@/components/ui/button"
import { Share2, Check } from "lucide-react"
import { useState } from "react"

export function ShareProfileButton({ profileId, profileName }: { profileId: string; profileName: string }) {
  const [copied, setCopied] = useState(false)

  const shareProfile = () => {
    const url = `${window.location.origin}/dashboard/profile/${profileId}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button onClick={shareProfile} variant="outline" className="font-mono text-sm w-full bg-transparent">
      {copied ? <Check className="mr-2 h-4 w-4" /> : <Share2 className="mr-2 h-4 w-4" />}
      {copied ? "Link copiado!" : "Compartilhar Perfil"}
    </Button>
  )
}
