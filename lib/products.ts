export interface SubscriptionPlan {
  id: string
  name: string
  description: string
  priceInCents: number
  features: string[]
  recommended?: boolean
  tier: "basic" | "accentia" | "master"
  limits: {
    languages: number | "unlimited"
    countries: number | "unlimited"
    accents: boolean
    contentFilters: boolean
    advancedStats: boolean
    heatmap: boolean
  }
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Flowency Basic",
    description: "Para explorar, descobrir, começar",
    priceInCents: 0,
    tier: "basic",
    limits: {
      languages: 3,
      countries: 3,
      accents: false,
      contentFilters: false,
      advancedStats: false,
      heatmap: false,
    },
    features: [
      "Até 3 idiomas",
      "Até 3 países",
      "Recomendações editoriais",
      "Tracking de conteúdo consumido",
      "XP básico e ranking global",
      "Estatísticas: semanal, mensal, anual",
      "Filtro de conteúdo infantil",
      "Badges iniciais",
    ],
  },
  {
    id: "accentia",
    name: "Flowency Accentia",
    description: "Para aprofundar, perceber nuances, cultura viva",
    priceInCents: 4990, // R$ 49,90
    tier: "accentia",
    recommended: true,
    limits: {
      languages: 7,
      countries: 10,
      accents: true,
      contentFilters: true,
      advancedStats: true,
      heatmap: false,
    },
    features: [
      "Tudo do Basic +",
      "Até 7 idiomas",
      "Até 10 países",
      "Busca por sotaques específicos",
      "Filtros por tipo de conteúdo (vlog, música, educação, etc)",
      "Estatísticas comparativas (você vs média global)",
      "XP acelerado",
      "Badges intermediárias e exclusivas",
      "Heatmap cultural básico",
    ],
  },
  {
    id: "master",
    name: "Flowency Master",
    description: "Acesso total, imersão completa, poder de curadoria",
    priceInCents: 9990, // R$ 99,90
    tier: "master",
    limits: {
      languages: "unlimited",
      countries: "unlimited",
      accents: true,
      contentFilters: true,
      advancedStats: true,
      heatmap: true,
    },
    features: [
      "Tudo do Accentia +",
      "Idiomas ilimitados",
      "Países ilimitados",
      "Todos os sotaques disponíveis",
      "Filtros avançados combináveis",
      "Ranking avançado (por idioma/região)",
      "Estatísticas profundas com heatmap cultural completo",
      "Evolução por idioma e tempo",
      "Badges raras e lendárias",
      "Perfil destacado (Master badge visível)",
      "Prioridade em novos recursos",
    ],
  },
]
