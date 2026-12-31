import type { Metadata } from "next"
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google"

import { AiChatWidget } from "@/components/ai-chat-widget"
import { AuthProvider } from "@/components/auth-provider"
import { CaterProDataProvider } from "@/components/caterpro-data-provider"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { ThemeProvider } from "@/components/theme-provider"
import { ToastProvider } from "@/components/toast-provider"
import { cn } from "@/lib/utils"

import "./globals.css"

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "CaterPro — Centralized Event & Catering Management Platform",
    template: "%s | CaterPro",
  },
  description:
    "Discover vetted catering packages, compare transparent menus, book events seamlessly, and manage catering operations in one unified platform.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "scroll-smooth antialiased",
        plusJakarta.variable,
        fontMono.variable,
        "font-sans"
      )}
    >
      <body className="flex min-h-svh flex-col bg-background text-foreground">
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <CaterProDataProvider>
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
                <AiChatWidget />
              </CaterProDataProvider>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
