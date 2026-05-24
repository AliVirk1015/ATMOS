import { Geist_Mono, Outfit } from "next/font/google"
import type { Metadata } from "next"

import "./globals.css"
import { cn } from "@/lib/utils";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/sonner";
import { Suspense } from "react";
import Loading from "./loading";

const outfit = Outfit({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "atomlearn — Adaptive Learning Platform",
  description:
    "Personalized learning paths powered by AI. Master in-demand skills with adaptive content, real-time tutoring, and progress tracking.",
  keywords: [
    "online learning",
    "adaptive learning",
    "AI tutor",
    "bootcamp",
    "atomlearn",
    "atomcamp",
  ],
  openGraph: {
    title: "atomlearn — Adaptive Learning Platform",
    description: "Personalized learning paths powered by AI.",
    type: "website",
    siteName: "atomlearn",
  },
  twitter: {
    card: "summary_large_image",
    title: "atomlearn",
    description: "Adaptive learning that fits you.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"

      className={cn("antialiased", fontMono.variable, "font-sans", outfit.variable)}
    >
      <body className="bg-surface-page text-white ">
        <Suspense fallback={<Loading />}>
          <Navigation />
          {children}
          <Toaster richColors position="bottom-right" theme="dark" />
        </Suspense>
      </body>
    </html>
  )
}
