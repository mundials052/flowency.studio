import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SUBSCRIPTION_PLANS } from "@/lib/products"
import { SITE_CONFIG } from "@/lib/constants"
import Link from "next/link"
import { Check, Mail, Instagram } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-balance text-5xl font-serif font-bold tracking-tight md:text-7xl">
            Domine Sotaques Regionais Autênticos
          </h1>
          <p className="mt-6 text-pretty text-lg font-mono leading-relaxed text-muted-foreground md:text-xl">
            Plataforma premium de imersão linguística. Aprenda inglês, português, espanhol e francês com sotaques
            regionais específicos através de conteúdo autêntico e envolvente.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="font-mono text-base">
                Começar Gratuitamente
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="font-mono text-base bg-transparent">
                Explorar Recursos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-t border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-serif font-bold md:text-5xl">Como Funciona</h2>
            <p className="mt-4 text-pretty font-mono leading-relaxed text-muted-foreground">
              Nossa metodologia única combina imersão autêntica com tecnologia avançada e gamificação
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-6xl gap-8 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="mb-2 text-4xl">🎯</div>
                <CardTitle className="font-serif">Escolha seu Sotaque</CardTitle>
                <CardDescription className="font-mono text-sm">
                  Selecione entre sotaques britânicos, americanos, australianos, portugueses e muito mais
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 text-4xl">📚</div>
                <CardTitle className="font-serif">Conteúdo Autêntico</CardTitle>
                <CardDescription className="font-mono text-sm">
                  Artigos, vídeos, podcasts e exercícios criados por falantes nativos de cada região
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 text-4xl">🏆</div>
                <CardTitle className="font-serif">Sistema de Gamificação</CardTitle>
                <CardDescription className="font-mono text-sm">
                  Ganhe XP, suba de nível, complete missões, desbloqueie badges e compete no ranking global
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Accents Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-serif font-bold md:text-5xl">Sotaques Disponíveis</h2>
            <p className="mt-4 text-pretty font-mono leading-relaxed text-muted-foreground">
              Cada sotaque com conteúdo especializado e culturalmente relevante
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-6xl gap-4 md:grid-cols-5">
            {[
              "🇬🇧 British RP",
              "🇺🇸 American",
              "🇦🇺 Australian",
              "🇮🇪 Irish",
              "🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scottish",
              "🇵🇹 Lisbon",
              "🇧🇷 Rio",
              "🇪🇸 Castilian",
              "🇲🇽 Mexican",
              "🇫🇷 Parisian",
            ].map((accent: string) => (
              <Card key={accent} className="text-center">
                <CardContent className="p-4">
                  <p className="font-mono text-sm">{accent}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-border bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-serif font-bold md:text-5xl">Planos e Preços</h2>
            <p className="mt-4 text-pretty font-mono leading-relaxed text-muted-foreground">
              Escolha o plano ideal para sua jornada de aprendizado
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-6xl gap-8 md:grid-cols-4">
            {SUBSCRIPTION_PLANS.map((plan: any) => (
              <Card key={plan.id} className={plan.recommended ? "border-2 border-primary shadow-lg" : ""}>
                <CardHeader>
                  {plan.recommended && <Badge className="mb-2 w-fit font-mono text-xs">Mais Popular</Badge>}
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
                    {plan.features.map((feature: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span className="font-mono text-sm leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={plan.priceInCents === 0 ? "/auth/signup" : "/auth/signup"}>
                    <Button className="mt-6 w-full font-mono" variant={plan.recommended ? "default" : "outline"}>
                      {plan.priceInCents === 0 ? "Começar Grátis" : "Assinar Agora"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-balance text-3xl font-serif font-bold md:text-5xl">Pronto para Começar sua Jornada?</h2>
            <p className="mt-4 text-pretty font-mono leading-relaxed text-muted-foreground">
              Junte-se a milhares de estudantes dominando sotaques autênticos
            </p>
            <div className="mt-10">
              <Link href="/auth/signup">
                <Button size="lg" className="font-mono text-base">
                  Criar Conta Gratuita
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-4xl">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-serif font-bold text-primary mb-2">{SITE_CONFIG.name}</h3>
                <p className="font-mono text-sm text-muted-foreground">Plataforma premium de imersão em idiomas</p>
              </div>
              <div className="flex flex-col items-center md:items-end gap-3">
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Mail className="size-4" />
                  {SITE_CONFIG.email}
                </a>
                <a
                  href={SITE_CONFIG.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Instagram className="size-4" />
                  @flowency.studio
                </a>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="font-mono text-xs text-muted-foreground">
                © 2025 {SITE_CONFIG.name}. Todos os direitos reservados.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
