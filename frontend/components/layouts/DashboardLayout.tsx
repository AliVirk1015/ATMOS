"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  GraduationCap,
  CaretLeft,
  SignOut,
  Spinner,
} from "@phosphor-icons/react"
import { useSession, signOut } from "@/lib/auth-client"
import { clearRoleCookie } from "@/actions/auth.actions"
import { toast } from "sonner"
import type { DashboardConfig } from "@/lib/dashboard-config"
import { avatarGradients } from "@/lib/dashboard-config"

interface DashboardLayoutProps {
  config: DashboardConfig
  children: React.ReactNode
}

export default function DashboardLayout({
  config,
  children,
}: DashboardLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = useSession()
  const [loggingOut, setLoggingOut] = useState(false)
  const [mounted, setMounted] = useState(false)
  const gradient = avatarGradients[config.theme]

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await clearRoleCookie()
      await signOut()
      toast.success("Signed out successfully")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Failed to sign out")
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: config.bgColor ?? "#0c0d0f" }}>
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-default bg-surface-sidebar md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-default px-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-text-secondary transition-colors hover:text-white"
          >
            <CaretLeft size={16} />
            <GraduationCap
              size={24}
              weight="fill"
              className="text-emerald-400"
            />
            <span className="font-heading text-lg font-semibold text-white">
              atom
              <span className="text-emerald-400">learn</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-sm font-semibold tracking-widest text-text-faint uppercase">
            {config.sectionLabel}
          </p>
          {config.links.map((link) => {
            const Icon = link.icon
            const isActive =
              pathname === link.href ||
              pathname.startsWith(link.href + "/")
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                  isActive
                    ? "bg-surface-active font-medium text-white"
                    : "text-text-subtle hover:bg-surface-hover hover:text-text-secondary"
                }`}
              >
                <Icon
                  size={18}
                  weight={isActive ? "fill" : "regular"}
                />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* User info + logout */}
        <div className="border-t border-default px-4 py-3">
          <div className="flex items-center gap-3">
            {mounted && session?.user?.image ? (
              <img
                src={session.user.image}
                alt=""
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br ${gradient.from} ${gradient.to} text-xs font-bold ${gradient.text}`}
              >
                {mounted
                  ? (session?.user?.name
                      ?.charAt(0)
                      ?.toUpperCase() ?? "?")
                  : "?"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-text-secondary">
                {mounted ? (session?.user?.name ?? "Loading...") : "Loading..."}
              </p>
              <p className="truncate text-xs text-text-ghost">
                {config.roleLabel}
              </p>
            </div>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors hover:bg-surface-subtle hover:text-text-muted"
            >
              {loggingOut ? (
                <Spinner
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <SignOut size={14} />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-default bg-surface-sidebar/95 backdrop-blur-md md:hidden">
        {config.links.map((link) => {
          const Icon = link.icon
          const isActive =
            pathname === link.href ||
            pathname.startsWith(link.href + "/")
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
                isActive
                  ? "text-emerald-400"
                  : "text-text-ghost"
              }`}
            >
              <Icon
                size={20}
                weight={isActive ? "fill" : "regular"}
              />
              <span className="text-xs">{link.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Main content */}
      <main className="w-full pb-20 md:ml-64 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
