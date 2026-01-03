"use client"
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps, useTheme as useNextTheme } from "next-themes"
import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  useEffect(() => {
    const supabase = createClient()
    
    // Atualiza a sessão periodicamente para manter o usuário logado
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // A sessão é automaticamente persistida pelo Supabase
    })
    
    return () => {
      subscription.unsubscribe()
    }
  }, [])
  
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}

export function useTheme() {
  return useNextTheme()
}
