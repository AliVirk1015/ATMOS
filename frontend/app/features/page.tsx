import type { Metadata } from "next"
import { FeaturesShowcase } from "@/components/FeaturesShowcase"

export const metadata: Metadata = {
    title: "Features — atomlearn",
    description: "Explore the AI-powered features that make atomlearn the most adaptive learning platform.",
}

export default function FeaturesPage() {
    return <FeaturesShowcase />
}
