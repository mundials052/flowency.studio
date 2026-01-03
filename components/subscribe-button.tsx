"use client"

import { Button } from "@/components/ui/button"
import { createSubscriptionCheckout } from "@/app/actions/stripe"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface SubscribeButtonProps {
  planId: string
  disabled?: boolean
}

export function SubscribeButton({ planId, disabled }: SubscribeButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubscribe = async () => {
    setIsLoading(true)
    try {
      const { url } = await createSubscriptionCheckout(planId)
      if (url) {
        window.location.href = url
      }
    } catch (error) {
      console.error("[v0] Subscription error:", error)
      alert("Erro ao processar assinatura. Tente novamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button onClick={handleSubscribe} disabled={disabled || isLoading} className="mt-6 w-full font-mono">
      {isLoading ? "Processando..." : disabled ? "Plano Atual" : "Assinar Agora"}
    </Button>
  )
}
