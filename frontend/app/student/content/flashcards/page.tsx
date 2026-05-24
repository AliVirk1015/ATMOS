"use client"

import { useState, Suspense } from "react"
import { motion, AnimatePresence } from "motion/react"
import { useSearchParams } from "next/navigation"
import {
    Cards, ArrowLeft, ArrowRight, ArrowsClockwise,
    Spinner, Warning, CheckCircle, Translate,
} from "@phosphor-icons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { generateFlashcards, translateContent, ApiError } from "@/lib/api"

interface Flashcard { front: string; back: string }

function FlashcardsContent() {
    const searchParams = useSearchParams()
    const lessonId = searchParams.get("lessonId") ?? ""

    const [cards, setCards] = useState<Flashcard[]>([])
    const [currentIdx, setCurrentIdx] = useState(0)
    const [flipped, setFlipped] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [generated, setGenerated] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [masteredIds, setMasteredIds] = useState<Set<number>>(new Set())
    const [translating, setTranslating] = useState(false)
    const [translatedBack, setTranslatedBack] = useState<Record<number, string>>({})

    const handleGenerate = async () => {
        if (!lessonId) {
            setError("No lesson selected. Go back and select a lesson first.")
            return
        }
        setGenerating(true)
        setError(null)
        try {
            const data = await generateFlashcards(lessonId)
            const fc = data.flashcards ?? []
            if (fc.length === 0) throw new Error("No flashcards generated — the lesson may have no content yet.")
            setCards(fc)
            setCurrentIdx(0)
            setFlipped(false)
            setGenerated(true)
            setMasteredIds(new Set())
            setTranslatedBack({})
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : e instanceof Error ? e.message : "Unknown error"
            setError(msg)
        } finally {
            setGenerating(false)
        }
    }

    const handleTranslate = async (idx: number) => {
        if (translatedBack[idx]) return
        setTranslating(true)
        try {
            const data = await translateContent(cards[idx].back, "ur")
            setTranslatedBack(prev => ({ ...prev, [idx]: data.translatedContent }))
        } catch {}
        setTranslating(false)
    }

    const card = cards[currentIdx]
    const totalCards = cards.length
    const masteredCount = masteredIds.size

    const markMastered = () => {
        setMasteredIds(prev => new Set([...prev, currentIdx]))
        goNext()
    }

    const goNext = () => {
        setFlipped(false)
        if (currentIdx < totalCards - 1) setCurrentIdx(i => i + 1)
        else setCurrentIdx(0) // loop
    }

    const goPrev = () => {
        setFlipped(false)
        if (currentIdx > 0) setCurrentIdx(i => i - 1)
        else setCurrentIdx(totalCards - 1)
    }

    // Intro state
    if (!generated) return (
        <div className="mx-auto max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-12 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                    <Cards size={40} weight="duotone" className="text-amber-400" />
                </div>
                <h1 className="font-heading text-3xl font-bold text-white">AI Flashcards</h1>
                <p className="mt-2 text-sm text-text-subtle">Generate study flashcards from your lesson content</p>
                <p className="mt-1 text-xs text-text-faint">Powered by Groq · Cards are generated from the lesson material</p>

                {!lessonId && (
                    <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
                        No lesson selected. <Link href="/student/content" className="underline">Go back</Link> and pick a lesson first.
                    </div>
                )}

                {error && (
                    <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">{error}</div>
                )}

                <Button onClick={handleGenerate} disabled={generating || !lessonId}
                    className="mt-8 rounded-xl bg-white px-8 py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50">
                    {generating
                        ? <><Spinner size={16} className="mr-2 animate-spin" />Generating Flashcards…</>
                        : <>Generate Flashcards <ArrowRight size={16} className="ml-2" /></>}
                </Button>

                <div className="mt-6">
                    <Link href="/student/content" className="text-xs text-text-faint hover:text-text-subtle">
                        ← Back to Content Studio
                    </Link>
                </div>
            </motion.div>
        </div>
    )

    // Flashcard view
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between">
                <div>
                    <h1 className="font-heading text-xl font-bold text-white">Flashcards</h1>
                    <p className="text-xs text-text-ghost">{totalCards} cards · {masteredCount} mastered</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={handleGenerate} disabled={generating}
                        className="flex items-center gap-1.5 rounded-lg border border-default bg-transparent px-3 py-2 text-xs text-text-muted hover:bg-surface-hover">
                        <ArrowsClockwise size={14} className={generating ? "animate-spin" : ""} /> Regenerate
                    </Button>
                    <Link href="/student/content">
                        <Button className="rounded-lg border border-default bg-transparent px-3 py-2 text-xs text-text-muted hover:bg-surface-hover">
                            Back
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* Progress bar */}
            <div>
                <div className="mb-1.5 flex justify-between text-xs text-text-faint">
                    <span>Card {currentIdx + 1} of {totalCards}</span>
                    <span>{masteredCount}/{totalCards} mastered</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                        animate={{ width: `${((currentIdx + 1) / totalCards) * 100}%` }} />
                </div>
            </div>

            {/* Flashcard */}
            <div className="perspective-1000">
                <motion.div
                    onClick={() => setFlipped(!flipped)}
                    className="relative cursor-pointer select-none"
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                    style={{ transformStyle: "preserve-3d" }}
                >
                    {/* Front */}
                    <div className={`rounded-2xl border border-amber-500/15 bg-gradient-to-br from-amber-500/[0.04] to-orange-500/[0.02] p-8 min-h-[280px] flex flex-col items-center justify-center text-center backface-hidden ${flipped ? "invisible" : ""}`}>
                        <span className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-amber-400/50">Question</span>
                        <p className="text-xl font-light leading-relaxed text-text-secondary">{card?.front}</p>
                        <p className="mt-6 text-xs text-text-fainter">Click to reveal answer</p>
                    </div>

                    {/* Back */}
                    <div className={`absolute inset-0 rounded-2xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/[0.04] to-cyan-500/[0.02] p-8 min-h-[280px] flex flex-col items-center justify-center text-center backface-hidden ${!flipped ? "invisible" : ""}`}
                        style={{ transform: "rotateY(180deg)" }}>
                        <span className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400/50">Answer</span>
                        <p className="text-lg leading-relaxed text-text-secondary">{card?.back}</p>

                        {translatedBack[currentIdx] && (
                            <div className="mt-4 rounded-lg border border-default bg-surface-card px-4 py-2 text-sm text-text-muted text-right" dir="rtl">
                                {translatedBack[currentIdx]}
                            </div>
                        )}

                        <button onClick={(e) => { e.stopPropagation(); handleTranslate(currentIdx) }}
                            disabled={translating || !!translatedBack[currentIdx]}
                            className="mt-4 flex items-center gap-1 text-xs text-text-faint hover:text-text-subtle disabled:opacity-30 transition-colors">
                            <Translate size={12} /> {translatedBack[currentIdx] ? "Translated" : translating ? "Translating…" : "Translate to Urdu"}
                        </button>
                    </div>
                </motion.div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
                <Button onClick={goPrev}
                    className="flex items-center gap-1.5 rounded-xl border border-default bg-transparent px-5 py-3 text-sm text-text-muted hover:bg-surface-hover">
                    <ArrowLeft size={16} /> Previous
                </Button>

                <Button onClick={markMastered} disabled={masteredIds.has(currentIdx)}
                    className={`flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-medium ${
                        masteredIds.has(currentIdx)
                            ? "bg-emerald-500/10 text-emerald-400 cursor-default"
                            : "bg-white text-black hover:bg-white/90"
                    }`}>
                    {masteredIds.has(currentIdx)
                        ? <><CheckCircle size={16} weight="fill" /> Mastered</>
                        : <>Got It <CheckCircle size={16} /></>}
                </Button>

                <Button onClick={goNext}
                    className="flex items-center gap-1.5 rounded-xl border border-default bg-transparent px-5 py-3 text-sm text-text-muted hover:bg-surface-hover">
                    Next <ArrowRight size={16} />
                </Button>
            </div>

            {/* Mastery summary */}
            {masteredCount === totalCards && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-6 text-center">
                    <CheckCircle size={40} weight="fill" className="mx-auto mb-3 text-emerald-400" />
                    <h2 className="font-heading text-xl font-bold text-white">All Cards Mastered! 🎉</h2>
                    <p className="mt-1 text-sm text-text-subtle">You've reviewed all {totalCards} flashcards</p>
                    <div className="mt-4 flex justify-center gap-3">
                        <Button onClick={() => { setMasteredIds(new Set()); setCurrentIdx(0); setFlipped(false) }}
                            className="rounded-xl border border-default bg-transparent px-5 py-2.5 text-sm text-text-muted hover:bg-surface-hover">
                            Review Again
                        </Button>
                        <Link href="/student/content">
                            <Button className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-white/90">
                                Back to Studio
                            </Button>
                        </Link>
                    </div>
                </motion.div>
            )}
        </div>
    )
}

export default function FlashcardsPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
                <Spinner size={32} className="animate-spin text-amber-400" />
            </div>
        }>
            <FlashcardsContent />
        </Suspense>
    )
}
