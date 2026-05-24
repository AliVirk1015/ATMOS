import React from "react"
import Image from "next/image"

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-screen w-full">
            <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
                <div className="w-full max-w-md">
                    {children}
                </div>
            </div>
            <div className="relative hidden w-1/2 overflow-hidden lg:flex lg:flex-col lg:items-center lg:justify-end">
                <div className="absolute inset-0 bg-surface-page" />

                <div className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full  blur-[120px]" />
                <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-12 pb-20">
                    <Image
                        src="/agentPic.avif"
                        alt="AI Agent Illustration"
                        width={600}
                        height={600}
                        className="w-full object-contain drop-shadow-2xl"
                        priority
                    />
                    <p className="mt-8 text-center text-xl font-light tracking-tight text-text-secondary">
                        Learn smarter with AI
                        <br />
                        <span className="text-text-ghost">that adapts to you.</span>
                    </p>
                    <p className="mt-3 text-center text-sm text-text-subtle">
                        Join thousands of learners building real skills
                    </p>
                </div>
            </div>
        </div>
    )
}