import type React from "react"
import type { Metadata } from "next"
import { Outfit, Inter, Poppins, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/navigation/navbar"
import { AuthProvider } from "@/components/auth/auth-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { ClientOnly } from "@/components/client-only"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Matcha Discovery - Find Your Perfect Cup",
  description: "Discover, review, and learn about premium matcha powders from around the world",
  generator: "v0.app",
}

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
  weight: ["300", "400", "600", "700", "800"],
})

const systemUI = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-system-ui",
  weight: ["300", "400", "600", "700", "800"],
})

const universalSans = Poppins({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-universal-sans",
  weight: ["300", "400", "600", "700", "800"],
})

const gtMaruMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-gt-maru-mono",
  weight: ["300", "400", "600", "700", "800"],
})

const nbInternationalPro = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-nb-international-pro",
  weight: ["400", "600", "700"],
})

const aktivGrotesk = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-aktiv-grotesk",
  weight: ["300", "400", "600", "700", "800"],
  style: ["normal"],
})

// Simple navbar fallback that doesn't use auth context
function NavbarFallback() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-[#F5F1EB]/95 backdrop-blur supports-[backdrop-filter]:bg-[#F5F1EB]/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          <Link href="/" className="flex items-center space-x-2 ml-6">
            <svg 
              className="w-9 h-9 text-sky-400" 
              viewBox="0 0 24 24" 
              fill="currentColor"
            >
              <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75S7 14 17 8z"/>
            </svg>
            <span className="text-2xl font-nb-international-pro font-semibold text-foreground tracking-normal">m a t c h a d o</span>
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${systemUI.variable} ${universalSans.variable} ${gtMaruMono.variable} ${nbInternationalPro.variable} ${aktivGrotesk.variable} antialiased`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ClientOnly fallback={<NavbarFallback />}>
            <AuthProvider>
              <Navbar />
              {children}
            </AuthProvider>
          </ClientOnly>
        </ThemeProvider>
      </body>
    </html>
  )
}
