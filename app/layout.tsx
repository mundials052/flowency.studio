import type React from "react"
import type { Metadata } from "next"
import { EB_Garamond, Space_Mono } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { DynamicFavicon } from "@/components/dynamic-favicon"
import "./globals.css"

const ebGaramond = EB_Garamond({ subsets: ["latin"] })
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Flowency Studio - Plataforma de Imersão em Idiomas",
  description: "Domine sotaques regionais autênticos com nossa plataforma premium de imersão linguística",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <DynamicFavicon />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
