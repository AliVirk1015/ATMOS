"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { useParams, useSearchParams } from "next/navigation"
import { CheckCircle, XCircle, ArrowRight, Trophy, Spinner, FilePdf } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useSession } from "@/lib/auth-client"
import { generateQuiz, submitQuizAssessment, ApiError } from "@/lib/api"
import type { QuizQuestion } from "@/lib/types"
import { toast } from "sonner"

type QuizState = "intro" | "active" | "summary"

export default function AssessmentPage() {
    const { data: session } = useSession()
    const userId = session?.user?.id ?? ""
    const params = useParams()
    const searchParams = useSearchParams()
    const courseId = params.id as string
    const moduleId = searchParams.get("moduleId") ?? ""

    const [state, setState] = useState<QuizState>("intro")
    const [questions, setQuestions] = useState<QuizQuestion[]>([])
    const [qIdx, setQIdx] = useState(0)
    const [selected, setSelected] = useState<number | null>(null)
    const [answers, setAnswers] = useState<Record<number, number>>({})
    const [showExplanation, setShowExplanation] = useState(false)
    const [generating, setGenerating] = useState(false)
    const [saving, setSaving] = useState(false)
    const [xpAwarded, setXpAwarded] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    const q = questions[qIdx]
    const totalQ = questions.length
    const score = questions.filter((q, i) => answers[i] === q.correctIndex).length
    const topicCounts = questions.reduce<Record<string, number>>((acc, item) => {
        if (!item.topic) return acc
        acc[item.topic] = (acc[item.topic] ?? 0) + 1
        return acc
    }, {})
    const difficultyCounts = questions.reduce<Record<string, number>>((acc, item) => {
        if (!item.difficulty) return acc
        acc[item.difficulty] = (acc[item.difficulty] ?? 0) + 1
        return acc
    }, {})
    const dominantTopic = Object.entries(topicCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "General"
    const dominantDifficulty = Object.entries(difficultyCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Mixed"
    const formatChip = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

    const startQuiz = async () => {
        if (!moduleId) {
            setError("No module selected. Go back and click 'Take Module Quiz' from a module.")
            return
        }
        setGenerating(true)
        setError(null)
        try {
            const data = await generateQuiz(moduleId, userId)
            const qs = data.questions ?? []
            if (qs.length === 0) throw new Error("No questions returned")
            setQuestions(qs)
            setQIdx(0)
            setAnswers({})
            setSelected(null)
            setShowExplanation(false)
            setState("active")
        } catch (e: unknown) {
            const msg = e instanceof ApiError ? e.detail : e instanceof Error ? e.message : "Unknown error"
            setError(`Failed to generate quiz: ${msg}`)
        } finally {
            setGenerating(false)
        }
    }

    useEffect(() => {
        if (state !== "summary" || !userId || !moduleId || questions.length === 0) return
        const responses = questions.map((q, i) => ({
            questionIndex: i,
            selectedIndex: answers[i] ?? -1,
            isCorrect: answers[i] === q.correctIndex,
        }))
        const pctScore = (score / questions.length) * 100
        setSaving(true)
        submitQuizAssessment({
            userId,
            moduleId,
            type: "ADAPTIVE_QUIZ",
            questions,
            responses,
            score: pctScore,
        })
            .then((res) => {
                if (res.xpAwarded) {
                    setXpAwarded(res.xpAwarded.xpAwarded)
                }
                if (res.badgesEarned.length > 0) {
                    const names = res.badgesEarned.map((b) => b.name).join(", ")
                    toast.success(`Badges earned: ${names}`)
                }
            })
            .catch((e: unknown) => {
                toast.error("Failed to save quiz results")
            })
            .finally(() => setSaving(false))
    }, [state])

    const submitAnswer = () => {
        if (selected === null) return
        setAnswers(p => ({ ...p, [qIdx]: selected }))
        setShowExplanation(true)
    }

    const nextQuestion = () => {
        setSelected(null)
        setShowExplanation(false)
        if (qIdx < totalQ - 1) setQIdx(p => p + 1)
        else setState("summary")
    }

    return (
        <div className="mx-auto max-w-2xl">
            <AnimatePresence mode="wait">
                {state === "intro" && (
                    <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-12 text-center">
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20">
                            <Trophy size={32} weight="fill" className="text-violet-400" />
                        </div>
                        <h1 className="font-heading text-2xl font-bold text-white">AI-Generated Quiz</h1>
                        <p className="mt-2 text-sm text-text-subtle">Powered by Groq · Questions generated from module content</p>
                        {!moduleId && (
                            <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-2 text-xs text-amber-400">
                                No module selected — navigate here via "Take Module Quiz" from a course module.
                            </p>
                        )}
                        {error && (
                            <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2 text-xs text-red-400">{error}</p>
                        )}
                        <Button onClick={startQuiz} disabled={generating || !moduleId}
                            className="mt-8 rounded-xl bg-white px-8 py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-50">
                            {generating
                                ? <><Spinner size={16} className="mr-2 animate-spin" />Generating Quiz…</>
                                : <>Start Quiz <ArrowRight size={16} className="ml-2" /></>}
                        </Button>
                    </motion.div>
                )}

                {state === "active" && q && (
                    <motion.div key={`q-${qIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="mt-8">
                        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-default bg-surface-card px-4 py-3">
                            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                                Adaptive Quiz
                            </span>
                            <span className="text-xs text-text-subtle">
                                Questions adapt based on your performance.
                            </span>
                        </div>
                        <div className="mb-4 flex flex-wrap gap-2">
                            {(q.topic || q.difficulty) ? (
                                <>
                                    {q.topic && (
                                        <span className="rounded-full border border-default bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                                            Topic · {q.topic}
                                        </span>
                                    )}
                                    {q.difficulty && (
                                        <span className="rounded-full border border-default bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                                            Difficulty · {formatChip(q.difficulty)}
                                        </span>
                                    )}
                                </>
                            ) : (
                                <span className="rounded-full border border-default bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                                    Topic · General
                                </span>
                            )}
                        </div>
                        <div className="mb-6">
                            <div className="mb-2 flex justify-between text-xs text-text-ghost">
                                <span>Question {qIdx + 1} of {totalQ}</span>
                                <span>{Math.round(((qIdx + 1) / totalQ) * 100)}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                                <motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
                                    animate={{ width: `${((qIdx + 1) / totalQ) * 100}%` }} />
                            </div>
                        </div>

                        <h2 className="font-heading mb-6 text-xl font-semibold text-white">{q.question}</h2>

                        <div className="space-y-3">
                            {q.options.map((opt, i) => {
                                const isCorrect = showExplanation && i === q.correctIndex
                                const isWrong = showExplanation && selected === i && i !== q.correctIndex
                                return (
                                    <button key={i} onClick={() => !showExplanation && setSelected(i)} disabled={showExplanation}
                                        className={`flex w-full items-center gap-3 rounded-xl border px-5 py-4 text-left text-sm transition-all ${
                                            isCorrect ? "border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-300" :
                                            isWrong ? "border-red-500/40 bg-red-500/[0.08] text-red-300" :
                                            selected === i ? "border-violet-500/40 bg-violet-500/[0.08] text-white" :
                                            "border-default bg-surface-card text-text-secondary hover:border-hover"}`}>
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                            isCorrect ? "bg-emerald-500/20 text-emerald-400" :
                                            isWrong ? "bg-red-500/20 text-red-400" :
                                            selected === i ? "bg-violet-500/20 text-violet-400" :
                                            "bg-surface-subtle text-text-ghost"}`}>
                                            {isCorrect ? <CheckCircle size={16} weight="fill" /> : isWrong ? <XCircle size={16} weight="fill" /> : String.fromCharCode(65 + i)}
                                        </span>
                                        {opt}
                                    </button>
                                )
                            })}
                        </div>

                        {showExplanation && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                className="mt-4 rounded-xl border border-default bg-surface-card p-4">
                                <p className="text-xs font-semibold uppercase text-text-subtle">Explanation</p>
                                <p className="mt-1 text-sm text-text-secondary">{q.explanation}</p>
                            </motion.div>
                        )}

                        <div className="mt-6">
                            {!showExplanation ? (
                                <Button onClick={submitAnswer} disabled={selected === null}
                                    className="w-full rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-30">
                                    Submit Answer
                                </Button>
                            ) : (
                                <Button onClick={nextQuestion}
                                    className="w-full rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90">
                                    {qIdx < totalQ - 1 ? <>Next Question <ArrowRight size={16} className="ml-2" /></> : "See Results"}
                                </Button>
                            )}
                        </div>
                    </motion.div>
                )}

                {state === "summary" && (
                    <motion.div key="summary" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-12 text-center">
                        <div className="mx-auto mb-6 max-w-lg rounded-2xl border border-default bg-surface-card px-4 py-4">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                                    Adaptive Quiz
                                </span>
                                <span className="text-xs text-text-subtle">
                                    Summary based on your adaptive path.
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap justify-center gap-2">
                                <span className="rounded-full border border-default bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                                    Topic · {dominantTopic}
                                </span>
                                <span className="rounded-full border border-default bg-surface-card px-3 py-1 text-xs font-medium text-text-secondary">
                                    Difficulty · {formatChip(dominantDifficulty)}
                                </span>
                            </div>
                        </div>
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
                            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl ${score >= totalQ * 0.7 ? "bg-gradient-to-br from-emerald-500/20 to-cyan-500/20" : "bg-gradient-to-br from-amber-500/20 to-orange-500/20"}`}>
                            <Trophy size={40} weight="fill" className={score >= totalQ * 0.7 ? "text-emerald-400" : "text-amber-400"} />
                        </motion.div>
                        <h1 className="font-heading text-3xl font-bold text-white">Quiz Complete!</h1>
                        {saving ? (
                            <p className="mt-2 text-sm text-text-subtle"><Spinner size={14} className="mr-2 inline animate-spin" />Saving results…</p>
                        ) : (
                            <>
                                <p className="mt-2 text-lg text-text-muted">
                                    You scored <span className="font-bold text-white">{score}/{totalQ}</span>
                                </p>
<p className="mt-1 text-sm text-text-muted">
    {score >= totalQ * 0.7 ? "Great job! You passed!" : "Keep practicing — you'll get there!"}
</p>
                                {xpAwarded !== null && <p className="mt-3 text-xs text-emerald-400">+{xpAwarded} XP earned</p>}
                            </>
                        )}
                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Button onClick={() => { setQIdx(0); setAnswers({}); setSelected(null); setShowExplanation(false); setState("intro") }}
                                className="rounded-xl border border-default bg-transparent px-6 py-3 text-sm text-text-secondary hover:bg-surface-hover">
                                Try Again
                            </Button>
                            <Button
                                onClick={async () => {
                                    const { generateQuizPDF } = await import("@/lib/generate-quiz-pdf")
                                    generateQuizPDF(questions, answers, score)
                                }}
                                className="flex items-center gap-2 rounded-xl border border-violet-500/20 bg-violet-500/10 px-6 py-3 text-sm font-medium text-violet-300 hover:bg-violet-500/20">
                                <FilePdf size={18} weight="duotone" /> Download PDF
                            </Button>
                            <Link href={`/student/courses/${courseId}`}>
                                <Button className="rounded-xl bg-white px-6 py-3 text-sm font-medium text-black hover:bg-white/90">
                                    Back to Course
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
