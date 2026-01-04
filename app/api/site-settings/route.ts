import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: siteSettings, error } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", ["site_name", "site_description", "favicon_url", "logo_url"])

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const settingsMap: Record<string, string> = {}
    siteSettings?.forEach((setting: any) => {
      if (setting.setting_value) {
        settingsMap[setting.setting_key] = setting.setting_value
      }
    })

    return NextResponse.json(settingsMap)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch site settings" }, { status: 500 })
  }
}