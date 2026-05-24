"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
    Microphone, Waveform, Clock, Robot, User,
    Trash, Download, Copy, Check,
} from "@phosphor-icons/react"
import VapiTutorButton, { type TranscriptEntry, type VapiStatus } from "@/components/VapiButton"

function formatTime(date: Date) {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
}

export default function TalkPage() {
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([])
    const [status, setStatus] = useState<VapiStatus>("idle")
    const [copied, setCopied] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll transcript
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [transcript])

    const finalTranscript = transcript.filter(t => t.isFinal)
    const isActive = status === "active"
    const isConnecting = status === "connecting"

    const clearTranscript = () => setTranscript([])

    const copyTranscript = () => {
        const text = finalTranscript
            .map(t => `[${t.role === "assistant" ? "AI Tutor" : "You"}] ${t.text}`)
            .join("\n\n")
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const downloadTranscript = async () => {
        const { default: jsPDF } = await import("jspdf")
        const doc = new jsPDF()
        const pageW = doc.internal.pageSize.getWidth()
        const pageH = doc.internal.pageSize.getHeight()
        let y = 20
        
        // Header
        doc.setFont("helvetica", "bold")
        doc.setFontSize(18)
        doc.setTextColor(20, 20, 30)
        doc.text("Voice Lesson Transcript", 20, y)
        y += 8
        
        doc.setFont("helvetica", "normal")
        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, y)
        y += 15
        
        // Transcript content
        doc.setFontSize(11)
        finalTranscript.forEach(t => {
            const roleName = t.role === "assistant" ? "AI Tutor" : "You"
            const time = formatTime(t.timestamp)
            const label = `[${time}] ${roleName}:`
            
            // Page break check
            if (y > pageH - 30) {
                doc.addPage()
                y = 20
            }

            doc.setFont("helvetica", "bold")
            if (t.role === "assistant") {
                doc.setTextColor(139, 92, 246) // violet
            } else {
                doc.setTextColor(16, 185, 129) // emerald
            }
            doc.text(label, 20, y)
            y += 6
            
            doc.setFont("helvetica", "normal")
            doc.setTextColor(40, 40, 50)
            const lines = doc.splitTextToSize(t.text, pageW - 40)
            
            // Check page overflow for the actual text
            if (y + lines.length * 6 > pageH - 20) {
                doc.addPage()
                y = 20
            }
            
            doc.text(lines, 20, y)
            y += lines.length * 6 + 8
        })
        
        doc.save(`voice-lesson-${new Date().toISOString().slice(0, 10)}.pdf`)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="font-heading text-2xl font-bold text-white">Voice Tutor</h1>
                <p className="mt-1 text-sm text-text-subtle">Have a real-time voice conversation with your AI tutor</p>
            </motion.div>

            <div className="grid gap-6 lg:grid-cols-5">
                {/* Left — Call Panel */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                    className="lg:col-span-2">
                    <div className="relative overflow-hidden rounded-2xl border border-default bg-surface-card">
                        {/* Decorative gradient bg */}
                        <div className="absolute inset-0 bg-gradient-to-b from-violet-500/[0.03] to-transparent pointer-events-none" />

                        <div className="relative flex flex-col items-center px-6 py-12">
                            {/* Status badge */}
                            <div className={`mb-8 flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                                isActive ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                                    : isConnecting ? "border-violet-500/20 bg-violet-500/10 text-violet-400"
                                        : "border-default bg-surface-elevated text-text-ghost"
                            }`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                    isActive ? "bg-emerald-400 animate-pulse" : isConnecting ? "bg-violet-400 animate-pulse" : "bg-white/20"
                                }`} />
                                {isActive ? "Active" : isConnecting ? "Connecting" : "Ready"}
                            </div>

                            {/* Vapi Button */}
                            <VapiTutorButton
                                onTranscriptUpdate={setTranscript}
                                onStatusChange={setStatus}
                            />
                        </div>

                        {/* Tips section */}
                        <div className="border-t border-white/[0.04] px-6 py-4">
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-text-fainter">How it works</p>
                            <ul className="space-y-1.5 text-xs text-text-subtle">
                                <li className="flex items-start gap-2">
                                    <span className="mt-0.5 text-violet-400">1.</span>
                                    Tap the button to start a voice conversation
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="mt-0.5 text-violet-400">2.</span>
                                    Ask questions about your course material
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="mt-0.5 text-violet-400">3.</span>
                                    Your conversation is transcribed in real-time
                                </li>
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* Right — Transcript Panel */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                    className="lg:col-span-3">
                    <div className="flex h-full flex-col rounded-2xl border border-default bg-surface-card">
                        {/* Transcript header */}
                        <div className="flex items-center justify-between border-b border-white/[0.04] px-5 py-3">
                            <div className="flex items-center gap-2">
                                <Waveform size={16} className="text-violet-400" />
                                <span className="text-sm font-medium text-text-secondary">Live Transcript</span>
                                {finalTranscript.length > 0 && (
                                    <span className="rounded-md bg-surface-subtle px-1.5 py-0.5 text-xs text-text-faint">
                                        {finalTranscript.length} messages
                                    </span>
                                )}
                            </div>
                            {finalTranscript.length > 0 && (
                                <div className="flex items-center gap-1">
                                    <button onClick={copyTranscript}
                                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-faint transition-colors hover:bg-surface-hover hover:text-text-subtle">
                                        {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                        {copied ? "Copied" : "Copy"}
                                    </button>
                                    <button onClick={downloadTranscript}
                                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-faint transition-colors hover:bg-surface-hover hover:text-text-subtle">
                                        <Download size={12} /> Save
                                    </button>
                                    <button onClick={clearTranscript}
                                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-text-faint transition-colors hover:bg-surface-hover hover:text-red-400/60">
                                        <Trash size={12} /> Clear
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Transcript content */}
                        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4" style={{ maxHeight: "calc(100vh - 280px)", minHeight: 400 }}>
                            {transcript.length === 0 ? (
                                <div className="flex h-full flex-col items-center justify-center text-center">
                                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10">
                                        <Microphone size={28} weight="duotone" className="text-violet-400/40" />
                                    </div>
<p className="text-sm text-text-subtle">
    {isActive ? "Listening... start speaking" : "Start a voice session to see the transcript"}
</p>
                                    <p className="mt-1 text-xs text-text-faint">
                                        Your conversation will appear here in real-time
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <AnimatePresence initial={false}>
                                        {transcript.map((entry, i) => (
                                            <motion.div
                                                key={`${i}-${entry.isFinal}`}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: entry.isFinal ? 1 : 0.6, y: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className={`flex gap-3 ${entry.role === "user" ? "flex-row-reverse" : ""}`}
                                            >
                                                {/* Avatar */}
                                                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                                    entry.role === "assistant"
                                                        ? "bg-gradient-to-br from-violet-500/20 to-purple-500/20"
                                                        : "bg-gradient-to-br from-emerald-500/20 to-cyan-500/20"
                                                }`}>
                                                    {entry.role === "assistant"
                                                        ? <Robot size={14} weight="fill" className="text-violet-400" />
                                                        : <User size={14} weight="fill" className="text-emerald-400" />
                                                    }
                                                </div>

                                                {/* Message bubble */}
                                                <div className={`max-w-[80%] ${entry.role === "user" ? "text-right" : ""}`}>
                                                    <div className={`inline-block rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                                        entry.role === "assistant"
                                                            ? "rounded-tl-md border border-default bg-surface-elevated text-text-secondary"
                                                            : "rounded-tr-md bg-violet-500/15 text-text-secondary"
                                                    } ${!entry.isFinal ? "italic opacity-60" : ""}`}>
                                                        {entry.text}
                                                        {!entry.isFinal && (
                                                            <span className="ml-1 inline-block h-2 w-2 animate-pulse rounded-full bg-white/30" />
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-text-fainter">
                                                        {formatTime(entry.timestamp)}
                                                        {!entry.isFinal && " · typing..."}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>

                        {/* Live indicator footer */}
                        <AnimatePresence>
                            {isActive && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                                    className="border-t border-white/[0.04] px-5 py-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className="relative flex h-2 w-2">
                                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                                            <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                                        </span>
                                        <span className="text-xs text-text-faint">Live transcription active</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}