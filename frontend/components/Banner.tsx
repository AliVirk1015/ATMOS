"use client"

import { motion } from "motion/react"
import { ArrowRight } from "@phosphor-icons/react"
import { Button } from "./ui/button"
import Image from "next/image"
import Grainient from "./Grainient"

const Banner = () => {
    return (
        <section className="flex w-full justify-center px-4 py-16 sm:px-6 md:py-24">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, ease: "easeOut" as const }}
                className="relative w-[90%] max-w-7xl overflow-hidden rounded-2xl border border-default"
            >
                <div className="absolute inset-0 z-0">
                    <Grainient
                        color1="#472670"
                        color2="#288163"
                        color3="#101113"
                        timeSpeed={0.25}
                        colorBalance={0}
                        warpStrength={1}
                        warpFrequency={5}
                        warpSpeed={2}
                        warpAmplitude={50}
                        blendAngle={0}
                        blendSoftness={0.05}
                        rotationAmount={500}
                        noiseScale={2}
                        grainAmount={0.1}
                        grainScale={2}
                        grainAnimated={false}
                        contrast={1.5}
                        gamma={1}
                        saturation={1}
                        centerX={0}
                        centerY={0}
                        zoom={0.9}
                    />
                </div>
                <div className="pointer-events-none absolute -top-px left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

                <div className="relative z-10 flex flex-col items-center md:flex-row">
                    {/* Left — Spaceman Image */}
                    <div className="relative flex w-full items-center justify-center px-8 pt-10 md:w-2/5 md:px-0 md:pt-0">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                            className="relative z-10"
                        >
                            <motion.div
                                animate={{ y: [0, -12, 0] }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                            >
                                <Image
                                    src="/spaceman.png"
                                    alt="Spaceman"
                                    width={320}
                                    height={320}
                                    className="h-48 w-auto object-contain drop-shadow-[0_0_40px_rgba(255,255,255,0.06)] sm:h-56 md:h-72 lg:h-80"
                                />
                            </motion.div>
                        </motion.div>

                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="h-48 w-48 rounded-full bg-emerald-500/[0.04] blur-3xl" />
                        </div>
                    </div>

                    <div className="flex w-full flex-col justify-center px-8 py-10 sm:px-12 md:w-3/5 md:py-16 lg:px-16 lg:py-20">
                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" as const }}
                            className="mb-4 text-xs tracking-[0.2em] text-emerald-400/80 uppercase"
                        >
                            Start your journey
                        </motion.p>

                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" as const }}
                            className="font-heading mb-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl"
                        >
                            Master skills that
                            <br />
                            <span className="text-text-ghost">shape your future.</span>
                        </motion.h2>

                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" as const }}
                            className="mb-8 max-w-md text-sm leading-relaxed text-text-muted sm:text-base"
                        >
                            From AI and data analytics to automation and Python &mdash; learn
                            at your own pace with an adaptive path built around your goals.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" as const }}
                        >
                            <Button className="group rounded-full bg-white px-7 py-2.5 text-sm font-medium text-black transition-all hover:bg-white/90">
                                Explore Courses
                                <ArrowRight
                                    size={15}
                                    weight="bold"
                                    className="ml-2 transition-transform group-hover:translate-x-1"
                                />
                            </Button>
                        </motion.div>
                    </div>
                </div>
            </motion.div>
        </section>
    )
}

export default Banner