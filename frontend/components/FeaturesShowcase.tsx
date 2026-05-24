"use client"

import { useRef, useState, useEffect } from "react"
import { motion, useScroll, useTransform, useMotionValueEvent, MotionValue } from "motion/react"
import {
    ChartLineUp,
    Graph,
    Star,
    Robot,
    Stack,
    Microphone,
} from "@phosphor-icons/react"
import Link from "next/link"
import { Button } from "./ui/button"
import { ArrowRight } from "@phosphor-icons/react"

const features = [
    {
        title: "Adaptive Quiz Engine",
        subtitle: "Quizzes that grow with you",
        description:
            "After every quiz, we analyze which topics you mastered vs. struggled with. The next quiz adapts — reinforcing weak areas at the right difficulty while challenging your strengths with advanced questions.",
        Icon: ChartLineUp,
        gradient: "from-violet-600 to-purple-400",
    },
    {
        title: "Knowledge Graph",
        subtitle: "See what you know",
        description:
            "Every concept you learn is mapped to an interactive visual graph. Watch your knowledge tree grow as you master new topics and discover hidden connections between subjects.",
        Icon: Graph,
        gradient: "from-blue-600 to-cyan-400",
    },
    {
        title: "Intelligent Talent Spotting",
        subtitle: "Find your stars",
        description:
            "Our AI continuously identifies high-performing students — not just by scores, but by consistency, speed, and depth. Instructors receive actionable alerts to nurture rising talent before it's lost.",
        Icon: Star,
        gradient: "from-amber-600 to-orange-400",
    },
    {
        title: "Hermes-Style Growing Agent",
        subtitle: "An AI that remembers",
        description:
            "Your AI companion remembers every conversation, evolves its personality based on your progress, and proactively checks in — encouraging when you struggle, challenging when you excel.",
        Icon: Robot,
        gradient: "from-emerald-600 to-teal-400",
    },
    {
        title: "Dynamic Content Rendering",
        subtitle: "One lesson, many paths",
        description:
            "The same lesson renders differently depending on your performance. Struggling students get step-by-step walkthroughs; advanced learners skip straight to challenge problems — all from one page.",
        Icon: Stack,
        gradient: "from-rose-600 to-pink-400",
    },
    {
        title: "Voice AI Agent",
        subtitle: "Just ask aloud",
        description:
            "Stuck on a problem? Just ask. Our voice AI tutor understands natural speech and responds in real-time. No typing, no searching — just a conversation that helps you learn faster.",
        Icon: Microphone,
        gradient: "from-sky-600 to-indigo-400",
    },
]

const N = features.length

function useFeatureMotionValues(scrollYProgress: MotionValue<number>) {
    const slice = 1 / N

    const opacities = features.map((_, i) => {
        const s = i * slice
        const e = s + slice

        if (i === 0) {
            return useTransform(
                scrollYProgress,
                [0, e * 0.70, e * 0.85, e],
                [1, 1, 0, 0],
            )
        }

        if (i === N - 1) {
            return useTransform(
                scrollYProgress,
                [s, s + slice * 0.15, s + slice * 0.30, 1],
                [0, 0, 1, 1],
            )
        }

        return useTransform(
            scrollYProgress,
            [s, s + slice * 0.10, s + slice * 0.25, s + slice * 0.75, s + slice * 0.90, e],
            [0, 0, 1, 1, 0, 0],
        )
    })

    const ys = features.map((_, i) => {
        const s = i * slice
        const e = s + slice

        if (i === 0) {
            return useTransform(scrollYProgress, [0, e], [0, -16])
        }

        if (i === N - 1) {
            return useTransform(
                scrollYProgress,
                [s, s + slice * 0.30, 1],
                [16, 0, -8],
            )
        }

        return useTransform(
            scrollYProgress,
            [s, s + slice * 0.25, s + slice * 0.75, e],
            [16, 0, 0, -16],
        )
    })

    const scrubberTop = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])
    const fillScale = scrollYProgress

    const dotOpacities = features.map((_, i) => {
        const mid = i * slice + slice / 2
        const half = slice * 0.30
        return useTransform(
            scrollYProgress,
            [Math.max(0, mid - half), mid, Math.min(1, mid + half)],
            [0.2, 1, 0.2],
        )
    })

    return { opacities, ys, scrubberTop, fillScale, dotOpacities }
}

function FeatureVisual({
    Icon,
    gradient,
}: {
    Icon: React.ElementType
    gradient: string
}) {
    return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
            <motion.div
                className={`absolute h-[300px] w-[300px] rounded-full bg-gradient-to-br ${gradient} opacity-30 blur-3xl`}
                animate={{
                    scale: [1, 1.12, 1],
                    rotate: [0, 6, 0],
                }}
                transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />
            <motion.div
                className={`absolute h-[200px] w-[200px] rounded-full bg-gradient-to-tr ${gradient} opacity-20 blur-2xl`}
                animate={{
                    scale: [1.15, 0.85, 1.15],
                    x: [0, 25, 0],
                    y: [0, -15, 0],
                }}
                transition={{
                    duration: 8,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            />
            <Icon size={80} weight="duotone" className="relative z-10 text-white/40" />
        </div>
    )
}

function ProgressLine({
    scrubberTop,
    fillScale,
    dotOpacities,
}: {
    scrubberTop: MotionValue<string>
    fillScale: MotionValue<number>
    dotOpacities: MotionValue<number>[]
}) {
    return (
        <div className="absolute right-5 top-1/2 -translate-y-1/2 flex h-[min(300px,55vh)] flex-col items-center md:right-7">
            <div className="relative flex h-full w-px flex-col">
                <div className="absolute inset-0 rounded-full bg-white/[0.07]" />
                <motion.div
                    className="absolute top-0 left-0 w-full rounded-full origin-top"
                    style={{
                        scaleY: fillScale,
                        height: "100%",
                        backgroundColor: "rgb(52 211 153 / 0.45)",
                    }}
                />
                {features.map((_, i) => (
                    <motion.div
                        key={i}
                        style={{ top: `${(i / (N - 1)) * 100}%`, opacity: dotOpacities[i] }}
                        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-[5px] w-[5px] rounded-full bg-emerald-400"
                    />
                ))}
                <motion.div
                    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_3px_rgb(52_211_153/0.55)]"
                    style={{ top: scrubberTop }}
                />
            </div>
        </div>
    )
}

function FeatureText({
    feature,
    index,
    opacity,
    y,
    isFirst,
}: {
    feature: (typeof features)[number]
    index: number
    opacity: MotionValue<number>
    y: MotionValue<number>
    isFirst?: boolean
}) {
    const [visible, setVisible] = useState(isFirst ?? false)
    useMotionValueEvent(opacity, "change", (v) => setVisible(v > 0.005))

    if (!visible) return null

    return (
        <motion.div
            style={isFirst ? { opacity } : { opacity, y }}
            className="absolute inset-0 flex flex-col justify-center px-8 pr-14 sm:px-12 md:px-14 lg:px-16"
        >
            <span className="mb-3 font-mono text-base tracking-[0.2em] text-text-fainter uppercase">
                0{index + 1}
            </span>
            <p className="mb-2 text-sm tracking-widest text-emerald-400/50 uppercase sm:text-base">
                {feature.subtitle}
            </p>
            <h3 className="font-heading mb-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                {feature.title}
            </h3>
            <p className="max-w-xl text-lg leading-[1.7] text-text-muted sm:text-xl">
                {feature.description}
            </p>
        </motion.div>
    )
}

export function FeaturesShowcase() {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })

    const { opacities, ys, scrubberTop, fillScale, dotOpacities } =
        useFeatureMotionValues(scrollYProgress)

    const [vhPerFeature, setVhPerFeature] = useState(100)
    useEffect(() => {
        const update = () => setVhPerFeature(window.innerWidth < 768 ? 100 : 100)
        update()
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    return (
        <section className="w-full py-16 md:py-24">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="mb-16 px-8 sm:px-12 md:mb-24 md:px-20 lg:px-32"
            >
                <p className="mb-4 text-xs tracking-[0.2em] text-text-faint uppercase sm:text-sm">
                    Platform Features
                </p>
                <h2 className="font-heading max-w-xl text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">
                    Everything you need to
                    <br />
                    <span className="text-text-ghost">learn without limits.</span>
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-text-muted sm:text-base">
                    Scroll through six AI-powered features designed to make learning personal, adaptive, and deeply engaging.
                </p>
            </motion.div>

            <div ref={containerRef} className="relative" style={{ height: `${N * vhPerFeature}vh` }}>
                <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden md:flex-row">
                    <div className="relative h-[45vh] w-full md:h-full md:w-1/2">
                        {features.map((feature, index) => {
                            const opacity = opacities[index]
                            const y = ys[index]
                            return (
                                <motion.div
                                    key={feature.title}
                                    style={index === 0 ? { opacity } : { opacity, y }}
                                    className="absolute inset-0 flex items-center justify-center p-6 md:p-12 lg:p-16"
                                >
                                    <div className="relative w-full overflow-hidden rounded-2xl border border-default bg-surface-card shadow-xl shadow-black/20 aspect-[4/3]">
                                        <div className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                                        <FeatureVisual Icon={feature.Icon} gradient={feature.gradient} />
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>

                    <div className="relative h-[55vh] w-full md:h-full md:w-1/2">
                        <ProgressLine
                            scrubberTop={scrubberTop}
                            fillScale={fillScale}
                            dotOpacities={dotOpacities}
                        />
                        <div className="relative h-full w-full">
                            {features.map((feature, index) => (
                                <FeatureText
                                    key={feature.title}
                                    feature={feature}
                                    index={index}
                                    opacity={opacities[index]}
                                    y={ys[index]}
                                    isFirst={index === 0}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="mx-auto mt-24 max-w-2xl px-8 text-center"
            >
                <h3 className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Ready to experience it?
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                    Start your personalized learning journey today. No two paths are the same — and yours is waiting.
                </p>
                <Link href="/sign-up">
                    <Button className="group mt-8 rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-white/90">
                        Start Learning Free
                        <ArrowRight size={16} weight="bold" className="ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                </Link>
            </motion.div>
        </section>
    )
}
