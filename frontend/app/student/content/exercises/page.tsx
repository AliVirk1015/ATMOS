"use client"

import { useState, Suspense } from "react"
import { motion, AnimatePresence } from "motion/react"
import { useSearchParams } from "next/navigation"
import {
    Code, ArrowRight, ArrowsClockwise, Spinner, Warning,
    Eye, EyeSlash, CheckCircle, CaretDown, CaretUp,
} from "@phosphor-icons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { generateExercises, ApiError } from "@/lib/api"

interface Exercise { problem: string; solution: string }

function ExercisesContent() {
    const searchParams = useSearchParams()
    const lessonId = searchParams.get("lessonId") ?? ""

    const [exercises, setExercises] = useState<Exercise[]>([])
    const [generating, setGenerating] = useState(false)
    const [generated, setGenerated] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [expandedSolutions, setExpandedSolutions] = useState<Set<number>>(new Set())
    const [completedIds, setCompletedIds] = useState<Set<number>>(new Set())

    const handleGenerate = async () => {
        if (!lessonId) {
            setError("No lesson selected. Go back and select a lesson first.")
            return
        }
        setGenerating(true)
        setError(null)
        try {
            const data = await generateExercises(lessonId)
            const ex = data.exercises ?? []
            if (ex.length === 0) throw new Error("No exercises generated — the lesson may have no content yet.")
            setExercises(ex)
            setGenerated(true)
            setExpandedSolutions(new Set())
            setCompletedIds(new Set())
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : e instanceof Error ? e.message : "Unknown error"
            setError(msg)
        } finally {
            setGenerating(false)
        }
    }

    const toggleSolution = (idx: number) => {
        setExpandedSolutions(prev => {
            const next = new Set(prev)
            if (next.has(idx)) next.delete(idx)
            else next.add(idx)
            return next
        })
    }

    const toggleComplete = (idx: number) => {
        setCompletedIds(prev => {
            const next = new Set(prev)
            if (next.has(idx)) next.delete(idx)
            else next.add(idx)
            return next
        })
    }

    const completedCount = completedIds.size
    const totalExercises = exercises.length

    // Intro state
    if (!generated) return (
        <div className="mx-auto max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-12 text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                    <Code size={40} weight="duotone" className="text-emerald-400" />
                </div>
                <h1 className="font-heading text-3xl font-bold text-white">Practice Exercises</h1>
                <p className="mt-2 text-sm text-text-subtle">AI-generated coding challenges from your lesson content</p>
                <p className="mt-1 text-xs text-text-faint">Powered by Groq · Problems match the lesson difficulty level</p>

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
                        ? <><Spinner size={16} className="mr-2 animate-spin" />Generating Exercises…</>
                        : <>Generate Exercises <ArrowRight size={16} className="ml-2" /></>}
                </Button>

                <div className="mt-6">
                    <Link href="/student/content" className="text-xs text-text-faint hover:text-text-subtle">
                        ← Back to Content Studio
                    </Link>
                </div>
            </motion.div>
        </div>
    )

    // Exercises view
    return (
        <div className="mx-auto max-w-3xl space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between">
                <div>
                    <h1 className="font-heading text-xl font-bold text-white">Practice Exercises</h1>
                    <p className="text-xs text-text-ghost">{totalExercises} exercises · {completedCount} completed</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={handleGenerate} disabled={generating}
                        className="flex items-center gap-1.5 rounded-lg border border-default bg-transparent px-3 py-2 text-xs text-text-muted hover:bg-surface-hover">
                        <ArrowsClockwise size={14} className={generating ? "animate-spin" : ""} /> New Set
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
                    <span>{completedCount}/{totalExercises} completed</span>
                    <span>{Math.round((completedCount / totalExercises) * 100)}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                        animate={{ width: `${(completedCount / totalExercises) * 100}%` }} />
                </div>
            </div>

            {/* Exercise list */}
            <div className="space-y-4">
                {exercises.map((exercise, i) => {
                    const isCompleted = completedIds.has(i)
                    const isSolutionOpen = expandedSolutions.has(i)

                    return (
                        <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className={`rounded-xl border transition-colors ${
                                isCompleted
                                    ? "border-emerald-500/20 bg-emerald-500/[0.02]"
                                    : "border-default bg-surface-card"
                            }`}>
                            {/* Problem */}
                            <div className="p-5">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                                            isCompleted
                                                ? "bg-emerald-500/15 text-emerald-400"
                                                : "bg-surface-subtle text-text-ghost"
                                        }`}>
                                            {isCompleted ? <CheckCircle size={14} weight="fill" /> : i + 1}
                                        </div>
                                        <span className="text-xs font-bold uppercase tracking-[0.15em] text-text-faint">Exercise {i + 1}</span>
                                    </div>
                                    <button onClick={() => toggleComplete(i)}
                                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                                            isCompleted
                                                ? "bg-emerald-500/10 text-emerald-400"
                                                : "bg-surface-hover text-text-ghost hover:bg-surface-active hover:text-text-muted"
                                        }`}>
                                        <CheckCircle size={12} weight={isCompleted ? "fill" : "regular"} />
                                        {isCompleted ? "Completed" : "Mark Done"}
                                    </button>
                                </div>

                                <div className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                                    {exercise.problem.split("```").map((segment, si) => {
                                        if (si % 2 === 1) {
                                            // Code block
                                            const lines = segment.split("\n")
                                            const lang = lines[0]?.trim() || ""
                                            const code = lang ? lines.slice(1).join("\n") : segment
                                            return (
                                                <pre key={si} className="my-3 overflow-x-auto rounded-lg bg-black/40 p-4 text-xs text-emerald-300">
                                                    <code>{code.trim()}</code>
                                                </pre>
                                            )
                                        }
                                        return <span key={si}>{segment}</span>
                                    })}
                                </div>
                            </div>

                            {/* Solution toggle */}
                            <div className="border-t border-white/[0.04]">
                                <button onClick={() => toggleSolution(i)}
                                    className="flex w-full items-center justify-between px-5 py-3 text-xs font-medium text-text-ghost hover:text-text-muted transition-colors">
                                    <span className="flex items-center gap-1.5">
                                        {isSolutionOpen ? <EyeSlash size={14} /> : <Eye size={14} />}
                                        {isSolutionOpen ? "Hide Solution" : "Show Solution"}
                                    </span>
                                    {isSolutionOpen ? <CaretUp size={12} /> : <CaretDown size={12} />}
                                </button>

                                <AnimatePresence>
                                    {isSolutionOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="border-t border-white/[0.04] px-5 py-4">
                                                <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-violet-400/50">Solution</p>
                                                <div className="whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
                                                    {exercise.solution.split("```").map((segment, si) => {
                                                        if (si % 2 === 1) {
                                                            const lines = segment.split("\n")
                                                            const lang = lines[0]?.trim() || ""
                                                            const code = lang ? lines.slice(1).join("\n") : segment
                                                            return (
                                                                <pre key={si} className="my-3 overflow-x-auto rounded-lg bg-black/40 p-4 text-xs text-cyan-300">
                                                                    <code>{code.trim()}</code>
                                                                </pre>
                                                            )
                                                        }
                                                        return <span key={si}>{segment}</span>
                                                    })}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {/* Completion summary */}
            {completedCount === totalExercises && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-6 text-center">
                    <CheckCircle size={40} weight="fill" className="mx-auto mb-3 text-emerald-400" />
                    <h2 className="font-heading text-xl font-bold text-white">All Exercises Done! 🎉</h2>
                    <p className="mt-1 text-sm text-text-subtle">You've completed all {totalExercises} practice exercises</p>
                    <div className="mt-4 flex justify-center gap-3">
                        <Button onClick={handleGenerate} disabled={generating}
                            className="rounded-xl border border-default bg-transparent px-5 py-2.5 text-sm text-text-muted hover:bg-surface-hover">
                            Generate More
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

export default function ExercisesPage() {
    return (
        <Suspense fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
                <Spinner size={32} className="animate-spin text-emerald-400" />
            </div>
        }>
            <ExercisesContent />
        </Suspense>
    )
}
