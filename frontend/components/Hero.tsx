"use client"

import { motion } from "motion/react"
import { ArrowRight, GraduationCap, ChartLineUp, UsersThree } from "@phosphor-icons/react"
import { Button } from "./ui/button"
import Image from "next/image"
import { LightRays } from "./ui/light-rays"

const Hero = () => {
    return (
        <>
            <LightRays />
            <section className="relative flex w-full flex-col md:flex-row">
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.025]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                        backgroundSize: "80px 80px",
                    }}
                />
                <div className="relative z-10 flex w-full flex-col justify-center px-8 py-10 sm:px-12 sm:py-16 md:w-1/2 md:px-16 md:py-20 lg:px-24">
                    <motion.div
                        initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.7, ease: "easeOut" as const }}
                        className="mb-10"
                    >
                        <span className="inline-flex items-center gap-2.5 rounded-full border border-default bg-surface-elevated px-5 py-2 text-xs tracking-[0.2em] text-text-subtle uppercase">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            </span>
                            Now Available
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" as const }}
                        className="mb-6 text-[2.5rem] leading-[1.08] font-light tracking-tight text-white sm:text-5xl md:text-5xl lg:text-6xl xl:text-7xl"
                    >
                        Learning that
                        <br />
                        adapts to
                        <br />
                        <span className="text-text-ghost">every student.</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.8, delay: 0.28, ease: "easeOut" as const }}
                        className="mb-10 max-w-md text-[15px] leading-[1.7] text-text-muted sm:text-base md:text-lg"
                    >
                        An intelligent learning platform that personalizes every lesson,
                        predicts where you&apos;ll need help, and keeps you on track —
                        from your first module to graduation.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.8, delay: 0.42, ease: "easeOut" as const }}
                        className="flex flex-col gap-4 sm:flex-row"
                    >
                        <Button className="group relative overflow-hidden rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition-all hover:bg-white/90">
                            Start Learning Free
                            <ArrowRight
                                size={16}
                                weight="bold"
                                className="ml-2 transition-transform group-hover:translate-x-1"
                            />
                        </Button>
                        <Button
                            variant="outline"
                            className="rounded-full border-default bg-surface-card px-8 py-3 text-sm font-medium text-text-muted transition-all hover:border-white/15 hover:text-text-secondary"
                        >
                            See How It Works
                        </Button>
                    </motion.div>
                </div>

                <div className="relative flex w-full items-center justify-center px-8 pb-12 md:w-1/2 md:px-0 md:pb-0">
                    <motion.div
                        initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 1, delay: 0.5, ease: "easeOut" as const }}
                        className="relative z-10 w-[80%] max-w-lg"
                    >
                        <div className="relative overflow-hidden rounded-2xl border border-default shadow-2xl shadow-black/50">
                            {/* Subtle top-edge glow */}
                            <div className="pointer-events-none absolute -top-px left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                            <Image
                                src="/homepage-manifesto.avif"
                                alt="atomcamp Adaptive Learning Dashboard"
                                width={600}
                                height={750}
                                className="w-full object-cover"
                                priority
                            />
                            {/* Bottom fade */}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101113] to-transparent" />
                        </div>
                    </motion.div>

                    {/* Active Learners badge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 0.9, ease: "easeOut" as const }}
                        className="absolute bottom-16 left-8 z-20 hidden rounded-xl border border-default bg-surface-elevated px-5 py-3 backdrop-blur-md md:flex"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                                <UsersThree size={16} weight="fill" className="text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-text-secondary">Active Learners</p>
                                <p className="font-heading text-lg font-semibold text-white">12,400+</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, delay: 1.1, ease: "easeOut" as const }}
                        className="absolute top-20 right-12 z-20 hidden rounded-xl border border-default bg-surface-elevated px-5 py-3 backdrop-blur-md md:flex"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-subtle">
                                <ChartLineUp size={16} weight="fill" className="text-text-muted" />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-text-secondary">Completion Rate</p>
                                <p className="font-heading text-lg font-semibold text-white">87%</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </>
    )
}

export default Hero