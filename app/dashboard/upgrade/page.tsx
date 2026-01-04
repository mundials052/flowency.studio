import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SUBSCRIPTION_PLANS } from "@/lib/products"
import { Check } from "lucide-react"
import type { Profile } from "@/lib/types"
import { SubscribeButton } from "@/components/subscribe-button"
import { ManageSubscriptionButton } from "@/components/manage-subscription-button"

export default async function UpgradePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single<Profile>()
  if (!profile) redirect("/auth/login")

  const hasActiveSubscription = profile.subscription_tier !== "free" && profile.subscription_status === "active"

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav profile={profile} />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-serif font-bold">Escolha Seu Plano</h1>
          <p className="mt-2 font-mono text-muted-foreground">
            {hasActiveSubscription ? "Atualize ou gerencie sua assinatura" : "Comece sua jornada premium hoje"}
          </p>
        </div>

        {hasActiveSubscription && (
          <div className="mb-8 flex justify-center">
            <ManageSubscriptionButton />
          </div>
        )}

        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrentPlan = profile.subscription_tier === plan.tier

            return (
              <Card
                key={plan.id}
                className={`${plan.recommended ? "border-2 border-primary shadow-lg" : ""} ${isCurrentPlan ? "bg-muted" : ""}`}
              >
                <CardHeader>
                  {plan.recommended && <Badge className="mb-2 w-fit font-mono text-xs">Mais Popular</Badge>}
                  {isCurrentPlan && <Badge className="mb-2 w-fit font-mono text-xs bg-green-500">Plano Atual</Badge>}
                  <CardTitle className="font-serif text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="font-mono text-sm">{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-serif font-bold">
                      {plan.priceInCents === 0
                        ? "Grátis"
                        : `R$ ${(plan.priceInCents / 100).toFixed(2).replace(".", ",")}`}
                    </span>
                    {plan.priceInCents > 0 && <span className="font-mono text-sm text-muted-foreground">/mês</span>}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.features.map((feature, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span className="font-mono text-sm leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.priceInCents > 0 ? (
                    <SubscribeButton planId={plan.id} disabled={isCurrentPlan} />
                  ) : (
                    <Button className="mt-6 w-full font-mono bg-transparent" variant="outline" disabled={isCurrentPlan}>
                      {isCurrentPlan ? "Plano Atual" : "Plano Gratuito"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
