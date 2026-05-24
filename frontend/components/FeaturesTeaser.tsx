"use client"

import { motion } from "motion/react"
import { ArrowRight, ChartLineUp, Robot, Microphone } from "@phosphor-icons/react"
import { Button } from "./ui/button"
import Link from "next/link"

const highlights = [
    {
        icon: ChartLineUp,
        label: "Adaptive Quizzes",
        color: "text-violet-400",
    },
    {
        icon: Robot,
        label: "AI Companion",
        color: "text-emerald-400",
    },
    {
        icon: Microphone,
        label: "Voice Agent",
        color: "text-sky-400",
    },
]

const FeaturesTeaser = () => {
    return (
        <section className="w-full py-20 md:py-28 px-6">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="mx-auto max-w-3xl text-center"
            >
                <p className="mb-4 text-xs tracking-[0.2em] text-text-faint uppercase">
                    Platform Features
                </p>
                <h2 className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
                    Everything you need to
                    <br />
                    <span className="text-text-ghost">learn without limits.</span>
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-text-muted sm:text-base">
                    From adaptive quizzes that evolve with you to an AI companion that remembers your journey — explore what makes atomlearn different.
                </p>

                <div className="mt-10 flex items-center justify-center gap-6 flex-wrap">
                    {highlights.map((h) => (
                        <div key={h.label} className="flex items-center gap-2 text-sm text-text-muted">
                            <h.icon size={18} className={h.color} />
                            <span>{h.label}</span>
                        </div>
                    ))}
                </div>

                <Link href="/features">
                    <Button className="group mt-10 rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-white/90">
                        Explore All Features
                        <ArrowRight size={16} weight="bold" className="ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                </Link>
            </motion.div>
        </section>
    )
}

export default FeaturesTeaser
