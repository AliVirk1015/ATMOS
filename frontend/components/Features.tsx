"use client"

import { useRef, useState, useEffect } from "react"
import { motion, useScroll, useTransform, useMotionValueEvent, MotionValue } from "motion/react"
import Image from "next/image"

const features = [
    {
        title: "Adaptive Learning Paths",
        subtitle: "No two journeys are the same",
        description:
            "Our system continuously analyses each learner's progress, pace, and knowledge gaps to personalise content recommendations — ensuring every student is always challenged at the right level.",
        image: "/continous linear.avif",
    },
    {
        title: "Instructor Intelligence",
        subtitle: "See who's struggling and why",
        description:
            "Give instructors real-time visibility into cohort performance. Identify at-risk learners early, understand where drop-offs occur, and intervene before students fall behind.",
        image: "/design more then code.avif",
    },
    {
        title: "Progress & Outcomes Tracking",
        subtitle: "Goals to completion in one view",
        description:
            "Unify goals, progress, feedback, and outcomes in a single dashboard. Track completion rates, skill acquisition, and learning velocity across every bootcamp and course.",
        image: "/graph.avif",
    },
    {
        title: "Smart Onboarding Engine",
        subtitle: "Start right, stay engaged",
        description:
            "Assess each learner's background and goals from day one. Automatically place them on the right track, surface relevant resources, and set expectations that drive long-term retention.",
        image: "/Graphs.avif",
    },
]

const N = features.length

function useAllFeatureMotionValues(scrollYProgress: MotionValue<number>) {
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

const Features = () => {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })

    const { opacities, ys, scrubberTop, fillScale, dotOpacities } =
        useAllFeatureMotionValues(scrollYProgress)

    const [vhPerFeature, setVhPerFeature] = useState(200)
    useEffect(() => {
        const update = () => setVhPerFeature(window.innerWidth < 768 ? 100 : 200)
        update()
        window.addEventListener("resize", update)
        return () => window.removeEventListener("resize", update)
    }, [])

    return (
        <section className="w-full py-16 md:py-24">
            {/* Section header */}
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
            </motion.div>

            <div ref={containerRef} className="relative" style={{ height: `${N * vhPerFeature}vh` }}>
                <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden md:flex-row">

                    {/* Left — images */}
                    <div className="relative h-[45vh] w-full md:h-full md:w-1/2">
                        {features.map((feature, index) => (
                            <FeatureImage
                                key={feature.title}
                                src={feature.image}
                                alt={feature.title}
                                opacity={opacities[index]}
                                y={ys[index]}
                                isFirst={index === 0}
                            />
                        ))}
                    </div>

                    {/* Right — text + progress line */}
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
        </section>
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
                        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-emerald-400"
                    />
                ))}
                <motion.div
                    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_3px_rgb(52_211_153/0.55)]"
                    style={{ top: scrubberTop }}
                />
            </div>
        </div>
    )
}

function FeatureImage({
    src,
    alt,
    opacity,
    y,
    isFirst,
}: {
    src: string
    alt: string
    opacity: MotionValue<number>
    y: MotionValue<number>
    isFirst?: boolean
}) {
    return (
        <motion.div
            style={isFirst ? { opacity } : { opacity, y }}
            className="absolute inset-0 flex items-center justify-center p-6 md:p-12 lg:p-16"
        >
            <div className="relative w-full overflow-hidden rounded-2xl border border-default bg-surface-card shadow-xl shadow-black/20">
                <div className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                <Image
                    src={src}
                    alt={alt}
                    width={600}
                    height={400}
                    className="w-full object-cover"
                />
            </div>
        </motion.div>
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
            <span className="mb-3 font-mono text-xs tracking-[0.2em] text-text-fainter uppercase">
                0{index + 1}
            </span>
            <p className="mb-2 text-xs tracking-widest text-emerald-400/50 uppercase sm:text-sm">
                {feature.subtitle}
            </p>
            <h3 className="font-heading mb-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
                {feature.title}
            </h3>
            <p className="max-w-md text-sm leading-[1.7] text-text-muted sm:text-base">
                {feature.description}
            </p>
        </motion.div>
    )
}

export default Features