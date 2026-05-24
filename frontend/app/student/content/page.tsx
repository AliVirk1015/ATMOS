"use client"

import { useEffect, useState } from "react"
import { motion } from "motion/react"
import { Cards, Code, Exam, BookOpen, ArrowRight, Spinner, Warning } from "@phosphor-icons/react"
import Link from "next/link"
import { getCourses, getCourseModules, getModuleLessons } from "@/lib/api"
import ContentStudioSkeleton from "@/components/skeletons/ContentStudioSkeleton"

const tools = [
    {
        id: "flashcards",
        label: "Flashcards",
        description: "AI-generated flashcards to test your recall of key concepts from any lesson",
        icon: <Cards size={28} weight="duotone" />,
        gradient: "from-amber-500/20 to-orange-500/20",
        iconColor: "text-amber-400",
        borderColor: "border-amber-500/20",
    },
    {
        id: "exercises",
        label: "Practice Exercises",
        description: "Coding and problem-solving exercises generated from lesson content",
        icon: <Code size={28} weight="duotone" />,
        gradient: "from-emerald-500/20 to-cyan-500/20",
        iconColor: "text-emerald-400",
        borderColor: "border-emerald-500/20",
    },
    {
        id: "quiz",
        label: "Module Quiz",
        description: "Test your knowledge with an AI-generated quiz covering an entire module",
        icon: <Exam size={28} weight="duotone" />,
        gradient: "from-violet-500/20 to-purple-500/20",
        iconColor: "text-violet-400",
        borderColor: "border-violet-500/20",
    },
]

export default function ContentHubPage() {
    const [courses, setCourses] = useState<{ id: string; title: string }[]>([])
    const [modules, setModules] = useState<{ id: string; title: string; lessonCount: number }[]>([])
    const [lessons, setLessons] = useState<{ id: string; title: string; contentType: string; duration: number }[]>([])
    const [selectedCourse, setSelectedCourse] = useState("")
    const [selectedModule, setSelectedModule] = useState("")
    const [selectedLesson, setSelectedLesson] = useState("")
    const [loadingCourses, setLoadingCourses] = useState(true)
    const [loadingModules, setLoadingModules] = useState(false)
    const [loadingLessons, setLoadingLessons] = useState(false)

    // Load courses
    useEffect(() => {
        setLoadingCourses(true)
        getCourses()
            .then(data => {
                const list = data.courses
                setCourses(list.map(c => ({ id: c.id, title: c.title })))
                if (list.length > 0) setSelectedCourse(list[0].id)
            })
            .catch(err => console.error("Failed to load courses:", err))
            .finally(() => setLoadingCourses(false))
    }, [])

    // Load modules when course changes
    useEffect(() => {
        if (!selectedCourse) return
        setModules([])
        setLessons([])
        setSelectedModule("")
        setSelectedLesson("")
        setLoadingModules(true)
        getCourseModules(selectedCourse)
            .then(data => {
                const mods = data.modules
                setModules(mods.map(m => ({ id: m.id, title: m.title, lessonCount: m.lessonCount ?? 0 })))
                if (mods.length > 0) setSelectedModule(mods[0].id)
            })
            .catch(err => console.error("Failed to load modules:", err))
            .finally(() => setLoadingModules(false))
    }, [selectedCourse])

    // Load lessons when module changes
    useEffect(() => {
        if (!selectedCourse || !selectedModule) return
        setLessons([])
        setSelectedLesson("")
        setLoadingLessons(true)
        getModuleLessons(selectedCourse, selectedModule)
            .then(data => {
                const lsns = data.lessons
                setLessons(lsns.map(l => ({ id: l.id, title: l.title, contentType: l.contentType, duration: l.duration })))
                if (lsns.length > 0) setSelectedLesson(lsns[0].id)
            })
            .catch(err => console.error("Failed to load lessons:", err))
            .finally(() => setLoadingLessons(false))
    }, [selectedCourse, selectedModule])

    if (loadingCourses) return <ContentStudioSkeleton />

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="font-heading text-2xl font-bold text-white">AI Content Studio</h1>
                <p className="mt-1 text-sm text-text-subtle">Generate flashcards, exercises, and quizzes powered by AI</p>
            </motion.div>

            {/* Context Selectors */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="rounded-xl border border-default bg-surface-card p-5">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-text-muted">
                    <BookOpen size={16} /> Select Lesson Context
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                    {/* Course */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-text-faint">
                            Course
                        </label>
                        <select
                            value={selectedCourse}
                            onChange={e => setSelectedCourse(e.target.value)}
                            disabled={loadingCourses}
                            className="w-full rounded-lg border border-default bg-surface-elevated px-3 py-2.5 text-sm text-white transition-opacity focus:border-white/[0.15] focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    </div>

                    {/* Module */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-text-faint">
                            Module
                            {loadingModules && <Spinner size={10} className="animate-spin text-text-ghost" />}
                        </label>
                        <select
                            value={selectedModule}
                            onChange={e => setSelectedModule(e.target.value)}
                            disabled={loadingModules || !selectedCourse}
                            className="w-full rounded-lg border border-default bg-surface-elevated px-3 py-2.5 text-sm text-white transition-opacity focus:border-white/[0.15] focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {loadingModules
                                ? <option>Loading…</option>
                                : modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)
                            }
                        </select>
                    </div>

                    {/* Lesson */}
                    <div>
                        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-widest text-text-faint">
                            Lesson
                            {loadingLessons && <Spinner size={10} className="animate-spin text-text-ghost" />}
                        </label>
                        <select
                            value={selectedLesson}
                            onChange={e => setSelectedLesson(e.target.value)}
                            disabled={loadingLessons || !selectedModule}
                            className="w-full rounded-lg border border-default bg-surface-elevated px-3 py-2.5 text-sm text-white transition-opacity focus:border-white/[0.15] focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {loadingLessons
                                ? <option>Loading…</option>
                                : lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)
                            }
                        </select>
                    </div>
                </div>
            </motion.div>

            {/* Tool Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
                {tools.map((tool, i) => {
                    const isQuiz = tool.id === "quiz"
                    const targetId = isQuiz ? selectedModule : selectedLesson
                    const href = isQuiz
                        ? `/student/courses/${selectedCourse}/assessment?moduleId=${selectedModule}`
                        : `/student/content/${tool.id}?lessonId=${targetId}`
                    const disabled = isQuiz ? !selectedModule : !selectedLesson

                    return (
                        <motion.div key={tool.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08 }}>
                            {disabled ? (
                                <div className="flex h-full flex-col rounded-xl border border-white/[0.04] bg-white/[0.01] p-6 opacity-40 cursor-not-allowed">
                                    <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} ${tool.iconColor}`}>
                                        {tool.icon}
                                    </div>
                                    <h3 className="font-heading text-lg font-semibold text-white">{tool.label}</h3>
                                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-text-muted">{tool.description}</p>
                                    <p className="mt-4 text-xs text-text-subtle">Select a {isQuiz ? "module" : "lesson"} above to enable</p>
                                </div>
                            ) : (
                                <Link href={href}>
                                    <div className={`group flex h-full flex-col rounded-xl border ${tool.borderColor} bg-surface-card p-6 transition-all hover:bg-surface-hover hover:border-opacity-40`}>
                                        <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} ${tool.iconColor} transition-transform group-hover:scale-110`}>
                                            {tool.icon}
                                        </div>
                                        <h3 className="font-heading text-lg font-semibold text-white group-hover:text-text-primary">{tool.label}</h3>
                                        <p className="mt-1.5 flex-1 text-xs leading-relaxed text-text-muted">{tool.description}</p>
                                        <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-text-subtle group-hover:text-text-secondary">
                                            Generate <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </div>
                                </Link>
                            )}
                        </motion.div>
                    )
                })}
            </div>
        </div>
    )
}