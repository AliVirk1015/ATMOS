"use client"

import DashboardLayout from "@/components/layouts/DashboardLayout"
import { instructorConfig } from "@/lib/dashboard-config"

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardLayout config={instructorConfig}>{children}</DashboardLayout>
}
