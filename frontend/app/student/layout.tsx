"use client"

import DashboardLayout from "@/components/layouts/DashboardLayout"
import { studentConfig } from "@/lib/dashboard-config"

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout config={studentConfig}>{children}</DashboardLayout>
}
