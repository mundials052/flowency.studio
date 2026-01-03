"use client"

import { Button } from "@/components/ui/button"
import { Share2, Check } from "lucide-react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function ShareProfileButton({ profileId, profileName }: { profileId: string; profileName: string }) {
  const [copied, setCopied] = useState(false)
  const [username, setUsername] = useState<string | null>(null)
  
  useEffect(() => {
    const fetchUsername = async () => {
      const supabase = createClient()
      const { data } = await supabase.from("profiles").select("username").eq("id", profileId).single()
      if (data?.username) {
        setUsername(data.username)
      }
    }
    
    fetchUsername()
  }, [profileId])

  const shareProfile = () => {
    const url = username 
      ? `${window.location.origin}/profile/@${username}`
      : `${window.location.origin}/dashboard/profile/${profileId}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button onClick={shareProfile} variant="outline" className="font-mono text-xs bg-transparent h-8 px-3">
      {copied ? <Check className="mr-1 h-3 w-3" /> : <Share2 className="mr-1 h-3 w-3" />}
      {copied ? "Copiado!" : "Compartilhar"}
    </Button>
  )
}
