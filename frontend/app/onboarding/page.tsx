"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import {
    ArrowRight, ArrowLeft, CheckCircle, GraduationCap,
    Lightning, Sparkle, Spinner, RocketLaunch,
} from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"
import {
    startOnboarding as apiStartOnboarding,
    submitOnboardingAnswer as apiSubmitAnswer,
    updateUserProfile as apiUpdateProfile,
    ApiError,
} from "@/lib/api"
import type { OnboardingQuestion } from "@/lib/types"

const backgroundOptions = [
    { id: "stem", label: "STEM / Technical Degree", icon: "🔬" },
    { id: "non-tech", label: "Non-Technical Background", icon: "📚" },
    { id: "working-pro", label: "Working Professional", icon: "💼" },
    { id: "student", label: "Current Student", icon: "🎓" },
    { id: "career-switch", label: "Career Switcher", icon: "🔄" },
]

const goalOptions = [
    { id: "data-science", label: "Data Science & ML" },
    { id: "ai-engineering", label: "AI & LLMs" },
    { id: "data-analytics", label: "Data Analytics" },
    { id: "automation", label: "AI Automation" },
    { id: "freelancing", label: "Freelancing" },
    { id: "career-growth", label: "Career Growth" },
]

const styleOptions = [
    { id: "visual", label: "Visual (videos, diagrams)", icon: "👁️" },
    { id: "reading", label: "Reading (articles, docs)", icon: "📖" },
    { id: "hands-on", label: "Hands-on (projects)", icon: "🛠️" },
    { id: "auditory", label: "Auditory (lectures)", icon: "🎧" },
]

const diffColors: Record<string, string> = {
    beginner: "text-emerald-400 bg-emerald-500/10",
    intermediate: "text-amber-400 bg-amber-500/10",
    advanced: "text-red-400 bg-red-500/10",
}

type Step = "background" | "goals" | "style" | "assessment" | "result"

export default function OnboardingPage() {
    const { data: session } = useSession()
    const userId = session?.user?.id

    const [step, setStep] = useState<Step>("background")
    const [background, setBackground] = useState<string | null>(null)
    const [goals, setGoals] = useState<string[]>([])
    const [style, setStyle] = useState<string | null>(null)

    const [assessmentId, setAssessmentId] = useState<string | null>(null)
    const [qIdx, setQIdx] = useState(0)
    const [totalQs, setTotalQs] = useState(5)
    const [question, setQuestion] = useState<OnboardingQuestion | null>(null)
    const [selected, setSelected] = useState<number | null>(null)
    const [showFeedback, setShowFeedback] = useState(false)
    const [correct, setCorrect] = useState(false)
    const [explanation, setExplanation] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [skipLoading, setSkipLoading] = useState(false)

    const stepNum = step === "background" ? 1 : step === "goals" ? 2 : step === "style" ? 3 : step === "assessment" ? 3 + qIdx + 1 : 99
    const totalSteps = 3 + (totalQs || 5) + 1
    const pct = Math.min((stepNum / totalSteps) * 100, 100)

    const handleStartAssessment = async () => {
        if (!userId) return
        setLoading(true)
        setError(null)
        try {
            const res = await apiStartOnboarding(userId)
            setAssessmentId(res.assessment_id)
            setQuestion(res.question)
            setQIdx(0)
            setTotalQs(res.total_questions)
            setStep("assessment")
        } catch (e: unknown) {
            setError(e instanceof ApiError ? e.detail : "Failed to start assessment")
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitAnswer = async () => {
        if (!userId || !assessmentId || selected === null || !question) return
        setLoading(true)
        try {
            const res = await apiSubmitAnswer(assessmentId, userId, qIdx, selected)
            setCorrect(res.correct)
            setExplanation(res.explanation)
            setShowFeedback(true)

            if (res.is_complete) {
                setTimeout(() => setStep("result"), 1500)
            } else {
                setTimeout(() => {
                    setSelected(null)
                    setShowFeedback(false)
                    if (res.question) {
                        setQuestion(res.question)
                        setQIdx(res.question_number)
                    }
                }, 1500)
            }
        } catch (e: unknown) {
            setError(e instanceof ApiError ? e.detail : "Failed to submit answer")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (error) {
            const t = setTimeout(() => setError(null), 5000)
            return () => clearTimeout(t)
        }
    }, [error])

    const handleSkip = async () => {
        if (!userId) return
        setSkipLoading(true)
        try {
            await apiUpdateProfile(userId, {
                onboarded: true,
                ...(background && { background }),
                ...(goals.length > 0 && { goals }),
                ...(style && { learningStyle: style }),
            })
            window.location.href = "/student"
        } catch (e: unknown) {
            setError(e instanceof ApiError ? e.detail : "Failed to skip onboarding")
        } finally {
            setSkipLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center px-4">
            {step !== "result" && (
                <div className="mb-8 w-full max-w-xl">
                    <div className="mb-4 flex justify-end">
                        <button
                            onClick={handleSkip}
                            disabled={skipLoading}
                            className="text-xs text-text-ghost hover:text-text-subtle transition-colors disabled:opacity-50"
                        >
                            {skipLoading ? "Skipping…" : "Skip for now →"}
                        </button>
                    </div>
                    <div className="mb-2 flex justify-between text-xs text-text-ghost">
                        <span>Step {stepNum}/{totalSteps}</span>
                        <span>{Math.round(pct)}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                        <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500" animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
                    </div>
                </div>
            )}

            {error && (
                <div className="mb-4 w-full max-w-xl rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2 text-sm text-red-400">{error}</div>
            )}

            <AnimatePresence mode="wait">
                {step === "background" && (
                    <motion.div key="bg" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="w-full max-w-xl">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20"><GraduationCap size={28} weight="fill" className="text-emerald-400" /></div>
                            <h1 className="font-heading text-2xl font-bold text-white">Tell us about yourself</h1>
                            <p className="mt-2 text-sm text-text-subtle">This helps us personalize your journey</p>
                        </div>
                        <div className="space-y-3">
                            {backgroundOptions.map((o) => (
                                <button key={o.id} onClick={() => setBackground(o.id)} className={`flex w-full items-center gap-4 rounded-xl border px-5 py-4 text-left transition-all ${background === o.id ? "border-emerald-500/40 bg-emerald-500/[0.08]" : "border-default bg-surface-card hover:border-hover"}`}>
                                    <span className="text-2xl">{o.icon}</span>
                                    <span className="text-sm font-medium text-text-secondary">{o.label}</span>
                                    {background === o.id && <CheckCircle size={20} weight="fill" className="ml-auto text-emerald-400" />}
                                </button>
                            ))}
                        </div>
                        <Button disabled={!background} onClick={() => setStep("goals")} className="mt-8 w-full rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-30">Continue <ArrowRight size={16} className="ml-2" /></Button>
                    </motion.div>
                )}

                {step === "goals" && (
                    <motion.div key="goals" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="w-full max-w-xl">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20"><Lightning size={28} weight="fill" className="text-violet-400" /></div>
                            <h1 className="font-heading text-2xl font-bold text-white">What are your goals?</h1>
                            <p className="mt-2 text-sm text-text-subtle">Select all that apply</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {goalOptions.map((o) => (
                                <button key={o.id} onClick={() => setGoals((p) => p.includes(o.id) ? p.filter((g) => g !== o.id) : [...p, o.id])} className={`rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all ${goals.includes(o.id) ? "border-violet-500/40 bg-violet-500/[0.08] text-white" : "border-default bg-surface-card text-text-secondary hover:border-hover"}`}>
                                    {o.label}
                                </button>
                            ))}
                        </div>
                        <div className="mt-8 flex gap-3">
                            <Button onClick={() => setStep("background")} className="rounded-xl border border-default bg-transparent px-5 py-3 text-sm text-text-secondary hover:bg-surface-hover"><ArrowLeft size={16} className="mr-2" />Back</Button>
                            <Button disabled={goals.length === 0} onClick={() => setStep("style")} className="flex-1 rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-30">Continue <ArrowRight size={16} className="ml-2" /></Button>
                        </div>
                    </motion.div>
                )}

                {step === "style" && (
                    <motion.div key="style" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="w-full max-w-xl">
                        <div className="mb-8 text-center">
                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20"><Sparkle size={28} weight="fill" className="text-cyan-400" /></div>
                            <h1 className="font-heading text-2xl font-bold text-white">How do you learn best?</h1>
                            <p className="mt-2 text-sm text-text-subtle">We&apos;ll adjust content format to your style</p>
                        </div>
                        <div className="space-y-3">
                            {styleOptions.map((o) => (
                                <button key={o.id} onClick={() => setStyle(o.id)} className={`flex w-full items-center gap-4 rounded-xl border px-5 py-4 text-left transition-all ${style === o.id ? "border-cyan-500/40 bg-cyan-500/[0.08]" : "border-default bg-surface-card hover:border-hover"}`}>
                                    <span className="text-2xl">{o.icon}</span>
                                    <span className="text-sm font-medium text-text-secondary">{o.label}</span>
                                    {style === o.id && <CheckCircle size={20} weight="fill" className="ml-auto text-cyan-400" />}
                                </button>
                            ))}
                        </div>
                        <div className="mt-8 flex gap-3">
                            <Button onClick={() => setStep("goals")} className="rounded-xl border border-default bg-transparent px-5 py-3 text-sm text-text-secondary hover:bg-surface-hover"><ArrowLeft size={16} className="mr-2" />Back</Button>
                            <Button disabled={!style || loading} onClick={handleStartAssessment} className="flex-1 rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-30">
                                {loading ? <><Spinner size={16} className="mr-2 animate-spin" />Starting…</> : <>Start Assessment <ArrowRight size={16} className="ml-2" /></>}
                            </Button>
                        </div>
                    </motion.div>
                )}

                {step === "assessment" && question && (
                    <motion.div key={`q-${qIdx}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="w-full max-w-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                {question.topic && <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs text-text-subtle">{question.topic}</span>}
                                <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${diffColors[question.difficulty] || ""}`}>{question.difficulty}</span>
                            </div>
                            <span className="text-xs text-text-ghost">Q{qIdx + 1}/{totalQs}</span>
                        </div>
                        <h2 className="font-heading mb-6 text-xl font-semibold text-white">{question.question}</h2>
                        <div className="space-y-3">
                            {question.options.map((opt, i) => {
                                const isSelected = selected === i
                                const showCorrect = showFeedback && i === question.correct_index
                                const showWrong = showFeedback && isSelected && i !== question.correct_index
                                return (
                                    <button key={i} onClick={() => !showFeedback && setSelected(i)} disabled={showFeedback || loading}
                                        className={`flex w-full items-center gap-3 rounded-xl border px-5 py-4 text-left text-sm transition-all ${
                                            showCorrect ? "border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-300" :
                                            showWrong ? "border-red-500/40 bg-red-500/[0.08] text-red-300" :
                                            isSelected ? "border-emerald-500/40 bg-emerald-500/[0.08] text-white" :
                                            "border-default bg-surface-card text-text-secondary hover:border-hover"}`}>
                                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                            showCorrect ? "bg-emerald-500/20 text-emerald-400" :
                                            showWrong ? "bg-red-500/20 text-red-400" :
                                            isSelected ? "bg-emerald-500/20 text-emerald-400" :
                                            "bg-surface-subtle text-text-ghost"}`}>
                                            {showCorrect ? <CheckCircle size={16} weight="fill" /> : showWrong ? <CheckCircle size={16} weight="fill" /> : String.fromCharCode(65 + i)}
                                        </span>
                                        {opt}
                                    </button>
                                )
                            })}
                        </div>

                        {showFeedback && (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                className="mt-4 rounded-xl border border-default bg-surface-card p-4">
                                <p className={`text-xs font-semibold uppercase ${correct ? "text-emerald-400" : "text-red-400"}`}>
                                    {correct ? "Correct! ✓" : "Not quite"}
                                </p>
                                <p className="mt-1 text-sm text-text-secondary">{explanation}</p>
                            </motion.div>
                        )}

                        <Button
                            disabled={selected === null || loading}
                            onClick={handleSubmitAnswer}
                            className="mt-8 w-full rounded-xl bg-white py-3 text-sm font-medium text-black hover:bg-white/90 disabled:opacity-30"
                        >
                            {loading ? (
                                <><Spinner size={16} className="mr-2 animate-spin" />Analyzing…</>
                            ) : showFeedback ? (
                                <>Proceeding…</>
                            ) : qIdx + 1 < totalQs ? (
                                <>Submit Answer <ArrowRight size={16} className="ml-2" /></>
                            ) : (
                                <>Submit Final Answer <CheckCircle size={16} className="ml-2" /></>
                            )}
                        </Button>
                    </motion.div>
                )}

                {step === "result" && (
                    <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="w-full max-w-xl text-center">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 200 }} className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20">
                            <RocketLaunch size={40} weight="fill" className="text-emerald-400" />
                        </motion.div>
                        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="font-heading text-3xl font-bold text-white">Your path is ready!</motion.h1>
                        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mx-auto mt-3 max-w-sm text-sm text-text-subtle">Based on your assessment, we&apos;ve created a personalized learning path.</motion.p>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>
                            <Button onClick={() => { window.location.href = "/student" }} className="mt-8 rounded-xl bg-white px-8 py-3 text-sm font-medium text-black hover:bg-white/90">Go to Dashboard <ArrowRight size={16} className="ml-2" /></Button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
