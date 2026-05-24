"use client"

import DashboardLayout from "@/components/layouts/DashboardLayout"
import { adminConfig } from "@/lib/dashboard-config"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout config={adminConfig}>{children}</DashboardLayout>
}
