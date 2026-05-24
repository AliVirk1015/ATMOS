"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"
import { Spinner } from "@phosphor-icons/react"
import Hero from "@/components/Hero"
import Banner from "@/components/Banner"
import Features from "@/components/Features"
import Contact from "@/components/Contact"
import Footer from "@/components/Footer"

const Landing = () => {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (isPending) return

    if (session?.user) {
      import("@/actions/user.actions").then(({ getCurrentUserWithRole }) => {
        getCurrentUserWithRole().then((res) => {
          const hasProfile = !!(res?.user as any)?.profile
          const role = res?.user?.role?.toUpperCase()
          if (!hasProfile) {
            // No UserProfile exists — send to registration
            router.push("/register")
          } else if (role === "ADMIN") router.push("/admin")
          else if (role === "INSTRUCTOR") router.push("/instructor")
          else if (role === "STUDENT") router.push("/student")
          else setChecking(false)
        })
      })
    } else {
      setChecking(false)
    }
  }, [session, isPending, router])

  if (isPending || checking) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Spinner size={24} className="animate-spin text-text-subtle" />
      </main>
    )
  }

  return (
    <main>
      <Hero />
      <Banner />
      <Features />
      <Contact />
      <Footer />
    </main>
  )
}

export default Landing
