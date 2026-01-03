"use client"

import { useEffect } from "react"
import { createClient } from "@/lib/supabase/client"

export function DynamicFavicon() {
  useEffect(() => {
    const updateFavicon = async () => {
      const supabase = createClient()
      
      const { data: siteSettings } = await supabase
        .from("site_settings")
        .select("setting_key, setting_value")
        .eq("setting_key", "favicon_url")
        .single()
      
      if (siteSettings?.setting_value) {
        const faviconUrl = siteSettings.setting_value
        
        // Remove favicons antigos
        const existingFavicons = document.head.querySelectorAll('link[rel*="icon"]')
        existingFavicons.forEach(favicon => favicon.remove())
        
        // Adiciona novo favicon
        const link = document.createElement('link')
        link.rel = 'icon'
        link.href = faviconUrl
        document.head.appendChild(link)
      }
    }
    
    updateFavicon()
  }, [])
  
  return null
}