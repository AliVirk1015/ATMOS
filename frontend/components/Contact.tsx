"use client"

import React, { useState } from 'react'
import { ArrowUpRight, PaperPlaneRight } from '@phosphor-icons/react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from './ui/button'
import { Input } from './ui/input'

const Contact = () => {
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        console.log("Sending:", { email, message })
        setTimeout(() => {
            setIsSubmitting(false)
            setEmail('')
            setMessage('')
        }, 1000)
    }

    return (
        <section className="relative w-full overflow-hidden  bg-surface-page">
            <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.03]">
                <Image
                    src="/square-pattern.png"
                    alt="Background Pattern"
                    fill
                    className="object-cover"
                />
            </div>

            <div className="relative z-10 mx-auto max-w-3xl px-6 py-24 text-center md:px-12 md:py-36 lg:py-44">
                <h2 className="font-heading text-3xl font-light tracking-tight text-text-primary sm:text-4xl md:text-5xl lg:text-6xl">
                    We are always open to
                    <br />
                    <span className="text-text-subtle">new conversations</span>
                </h2>

                <p className="mx-auto mt-6 max-w-md text-base tracking-tight text-text-muted sm:text-lg">
                    Have questions about a course, need help getting started,
                    or want to partner with us? We&apos;re here to help.
                </p>
                <form onSubmit={handleSend} className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-0">
                    <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@atomcamp.io"
                        className="w-full rounded-xl border border-stronger bg-surface-mid px-5 py-4 text-sm text-white placeholder:text-text-faint transition-all focus:border-emerald-500/40 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-emerald-500/40 sm:rounded-r-none sm:border-r-0"
                    />
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="group flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-medium text-black transition-all hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-l-none"
                    >
                        {isSubmitting ? "Sending…" : "Send"}
                        {!isSubmitting && (
                            <PaperPlaneRight
                                size={15}
                                weight="fill"
                                className="transition-transform group-hover:translate-x-0.5 "
                            />
                        )}
                    </Button>
                </form>

                <div className="mt-16 flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-12">
                    <div className="flex flex-col items-center gap-1.5">
                        <p className="text-xs tracking-[0.3em] text-text-faint uppercase">
                            General inquiries
                        </p>
                        <Link
                            href="mailto:support@atomcamp.io"
                            className="group flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-white"
                        >
                            support@atomcamp.io
                            <ArrowUpRight
                                size={13}
                                className="text-text-ghost transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                            />
                        </Link>
                    </div>

                    <div className="hidden h-8 w-px bg-white/10 sm:block" />

                    <div className="flex flex-col items-center gap-1.5">
                        <p className="text-xs tracking-[0.3em] text-text-faint uppercase">
                            Careers
                        </p>
                        <Link
                            href="mailto:careers@atomcamp.io"
                            className="group flex items-center gap-2 text-sm text-text-muted transition-colors hover:text-white"
                        >
                            careers@atomcamp.io
                            <ArrowUpRight
                                size={13}
                                className="text-text-ghost transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                            />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default Contact