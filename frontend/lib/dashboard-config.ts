import {
  House,
  BookOpen,
  ChatsCircle,
  UserCircle,
  Cards,
  Waveform,
  Microphone,
  ChartBar,
  Users,
  Gear,
} from "@phosphor-icons/react"
import type { Icon } from "@phosphor-icons/react"

export interface NavLink {
  label: string
  href: string
  icon: Icon
}

export interface DashboardConfig {
  basePath: string
  sectionLabel: string
  roleLabel: string
  links: NavLink[]
  /** Determines avatar gradient and other theme-specific styling */
  theme: "student" | "instructor" | "admin"
  /** Root background override (defaults to sidebar bg for instructor/admin) */
  bgColor?: string
}

export const avatarGradients: Record<string, { from: string; to: string; text: string }> = {
  student: { from: "from-emerald-500/20", to: "to-cyan-500/20", text: "text-emerald-400" },
  instructor: { from: "from-violet-500/20", to: "to-purple-500/20", text: "text-violet-400" },
  admin: { from: "from-amber-500/20", to: "to-orange-500/20", text: "text-amber-400" },
}

export const studentConfig: DashboardConfig = {
  basePath: "/student",
  sectionLabel: "Learning",
  roleLabel: "Student",
  theme: "student",
  bgColor: "#101113",
  links: [
    { href: "/student", label: "Dashboard", icon: House },
    { href: "/student/courses", label: "Courses", icon: BookOpen },
    { href: "/student/content", label: "Content Studio", icon: Cards },
    { href: "/student/podcasts", label: "Podcasts", icon: Waveform },
    { href: "/student/tutor", label: "AI Tutor", icon: ChatsCircle },
    { href: "/student/talk", label: "Voice Tutor", icon: Microphone },
    { href: "/student/profile", label: "Profile", icon: UserCircle },
  ],
}

export const instructorConfig: DashboardConfig = {
  basePath: "/instructor",
  sectionLabel: "Instructor",
  roleLabel: "Instructor",
  theme: "instructor",
  links: [
    { href: "/instructor", label: "Overview", icon: ChartBar },
    { href: "/instructor/students", label: "Students", icon: Users },
    { href: "/instructor/groups", label: "Study Groups", icon: Users },
  ],
}

export const adminConfig: DashboardConfig = {
  basePath: "/admin",
  sectionLabel: "Admin",
  roleLabel: "Admin",
  theme: "admin",
  links: [
    { href: "/admin", label: "Analytics", icon: ChartBar },
    { href: "/admin/courses", label: "Manage Courses", icon: Gear },
  ],
}
