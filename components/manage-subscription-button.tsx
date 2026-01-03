"use client"

import { Button } from "@/components/ui/button"
import { createPortalSession } from "@/app/actions/stripe"
import { useState } from "react"
import { Settings } from "lucide-react"

export function ManageSubscriptionButton() {
  const [isLoading, setIsLoading] = useState(false)

  const handleManage = async () => {
    setIsLoading(true)
    try {
      const { url } = await createPortalSession()
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error("[v0] Portal error:", error)
      alert("Erro ao acessar portal. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleManage} disabled={isLoading} variant="outline" className="gap-2 font-mono bg-transparent">
      <Settings className="size-4" />
      {isLoading ? "Carregando..." : "Gerenciar Assinatura"}
    </Button>
  )
}
