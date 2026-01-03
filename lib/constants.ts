export const SITE_CONFIG = {
  name: "Flowency Studio",
  email: "flowency.studio@gmail.com",
  instagram: "https://www.instagram.com/flowency.studio",
  description: "Plataforma premium de imersão em idiomas com foco em sotaques regionais",
}

// XP required for each level (exponential growth)
export function getXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1))
}

// Get level from total XP
export function getLevelFromXP(xp: number): number {
  let level = 1
  let totalXPNeeded = 0

  while (totalXPNeeded <= xp) {
    totalXPNeeded += getXPForLevel(level)
    if (totalXPNeeded <= xp) level++
  }

  return level
}

// Get XP progress for current level
export function getXPProgress(xp: number, level: number): { current: number; needed: number; percentage: number } {
  const xpForCurrentLevel = getXPForLevel(level)
  const xpForPreviousLevel = level > 1 ? getXPForLevel(level - 1) : 0

  let totalXPForCurrentLevel = 0
  for (let i = 1; i < level; i++) {
    totalXPForCurrentLevel += getXPForLevel(i)
  }

  const currentLevelXP = xp - totalXPForCurrentLevel
  const percentage = (currentLevelXP / xpForCurrentLevel) * 100

  return {
    current: currentLevelXP,
    needed: xpForCurrentLevel,
    percentage: Math.min(percentage, 100),
  }
}

// Role badges with colors
export const ROLE_BADGES = {
  student: { label: "Estudante", color: "bg-blue-500/10 text-blue-500" },
  admin: { label: "Admin", color: "bg-purple-500/10 text-purple-500" },
  head_admin: { label: "Head Admin", color: "bg-red-500/10 text-red-500" },
}

// Tier badges with colors
export const TIER_BADGES = {
  free: { label: "Free", color: "bg-gray-500/10 text-gray-500" },
  basic: { label: "Basic", color: "bg-green-500/10 text-green-500" },
  premium: { label: "Premium", color: "bg-primary/10 text-primary" },
  unlimited: { label: "Unlimited", color: "bg-accent/10 text-accent" },
}
