"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { useParams, useRouter } from "next/navigation"
import { CheckCircle, ChatsCircle, Exam, Clock, ArrowRight, CaretRight, Sparkle, CircleNotch } from "@phosphor-icons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChatBubble } from "@/components/lms"
import type { ChatRole } from "@/lib/types"
import { updateProgress, sendTutorMessage, getLessonContent, reexplainChunk } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { toast } from "sonner"

const mockChat: { role: ChatRole; content: string }[] = [
    { role: "ASSISTANT", content: "Hello! I am your AI tutor. Ask me any questions about this lesson." },
]

export default function LessonPage() {
    const params = useParams()
    const router = useRouter()
    const courseId = params.id as string
    const lessonId = params.lessonId as string

    const { data: session } = useSession()
    const userId = session?.user?.id

    const [lessonData, setLessonData] = useState<any>(null)
    const [chunks, setChunks] = useState<any[]>([])
    const [loadingLesson, setLoadingLesson] = useState(true)

    const [showTutor, setShowTutor] = useState(false)
    const [chatMessages, setChatMessages] = useState(mockChat)
    const [chatInput, setChatInput] = useState("")
    const [isCompleted, setIsCompleted] = useState(false)
    const [sending, setSending] = useState(false)
    const [completing, setCompleting] = useState(false)
    const [reexplainingChunkId, setReexplainingChunkId] = useState<string | null>(null)

    useEffect(() => {
        if (!userId) return;
        
        async function fetchLesson() {
            try {
                const res = await getLessonContent(lessonId, userId!);
                setLessonData(res);
                setChunks(res.chunks || []);
            } catch (e: any) {
                toast.error("Failed to load lesson content");
            } finally {
                setLoadingLesson(false);
            }
        }
        
        fetchLesson();
    }, [lessonId, userId]);

    const handleSendMessage = async () => {
        if (!chatInput.trim()) return
        const msg = chatInput.trim()
        setChatMessages((prev) => [...prev, { role: "USER" as ChatRole, content: msg }])
        setChatInput("")
        setSending(true)
        try {
            const res = await sendTutorMessage(msg, courseId, lessonId)
            setChatMessages((prev) => [...prev, { role: "ASSISTANT" as ChatRole, content: res.response }])
        } catch {
            setChatMessages((prev) => [...prev, { role: "ASSISTANT" as ChatRole, content: "The AI tutor will provide context-aware answers once the backend is fully connected." }])
        } finally {
            setSending(false)
        }
    }

    const handleComplete = async () => {
        if (!userId || completing) return
        setCompleting(true)
        try {
            const result = await updateProgress(userId, lessonId, { status: "COMPLETED" })
            setIsCompleted(true)
            if (result.xpAwarded) {
                toast.success(`+${result.xpAwarded.xpAwarded} XP earned!`)
            }
            if (result.badgesEarned?.length) {
                result.badgesEarned.forEach(b => toast.success(`Badge earned: ${b.name}`))
            }
        } catch (e: any) {
            toast.error(`Failed to mark complete: ${e.message ?? "Unknown error"}`)
        } finally {
            setCompleting(false)
        }
    }

    const handleReexplain = async (chunkIndex: number, style: string) => {
        const chunk = chunks[chunkIndex];
        setReexplainingChunkId(chunk.id);
        try {
            const res = await reexplainChunk(chunk.content, style, userId, lessonData?.lesson?.title);
            const newChunks = [...chunks];
            newChunks[chunkIndex] = { ...newChunks[chunkIndex], content: res.content };
            setChunks(newChunks);
            toast.success("Content updated!");
        } catch (e) {
            toast.error("Failed to re-explain content");
        } finally {
            setReexplainingChunkId(null);
        }
    }

    if (loadingLesson) {
        return <div className="flex h-[50vh] items-center justify-center text-text-faint"><CircleNotch size={32} className="animate-spin text-violet-500" /></div>
    }

    if (!lessonData) {
        return <div className="flex h-[50vh] items-center justify-center text-text-faint">Lesson not found</div>
    }

    const { lesson, appliedTier, heuristicScore } = lessonData;

    return (
        <div className="flex gap-6">
            {/* Main content */}
            <div className={`flex-1 space-y-6 ${showTutor ? "max-w-[60%]" : ""}`}>
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-xs text-text-ghost">
                    <Link href={`/courses/${courseId}`} className="hover:text-text-muted">Course</Link>
                    <CaretRight size={10} />
                    <span className="text-text-faint">Module</span>
                    <CaretRight size={10} />
                    <span className="text-text-muted">{lesson.title}</span>
                </div>

                {/* Lesson header */}
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="flex items-center gap-3">
                        <h1 className="font-heading text-2xl font-bold text-white">{lesson.title}</h1>
                        {appliedTier && (
                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                appliedTier === "ADVANCED" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                                appliedTier === "BEGINNER" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            }`}>
                                {appliedTier} MODE
                            </span>
                        )}
                    </div>
                    <div className="mt-2 flex items-center gap-4 text-xs text-text-ghost">
                        <span className="flex items-center gap-1"><Clock size={12} />{lesson.duration} min</span>
                        <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-blue-400">{lesson.contentType}</span>
                        {heuristicScore !== undefined && (
                            <span className="text-text-muted">Mastery Score: {(heuristicScore * 100).toFixed(0)}%</span>
                        )}
                    </div>
                </motion.div>

                {/* Lesson content */}
                <div className="space-y-6">
                    {chunks.length === 0 ? (
                        <div className="rounded-xl border border-default bg-surface-card p-6 text-sm text-text-secondary">
                            No content available for this lesson.
                        </div>
                    ) : chunks.map((chunk, index) => (
                        <motion.div key={chunk.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + (index * 0.1) }} className="group relative rounded-xl border border-default bg-surface-card p-6">
                            <div className="prose prose-invert max-w-none text-sm leading-relaxed text-text-secondary">
                                <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: chunk.content.replace(/```python\n([\s\S]*?)```/g, '<pre class="rounded-lg bg-black/40 p-4 text-xs text-emerald-300 overflow-x-auto"><code>$1</code></pre>').replace(/## (.*)/g, '<h2 class="text-lg font-semibold text-white mt-6 mb-2">$1</h2>').replace(/# (.*)/g, '<h1 class="text-xl font-bold text-white mb-4">$1</h1>').replace(/`([^`]+)`/g, '<code class="rounded bg-white/10 px-1.5 py-0.5 text-xs text-cyan-300">$1</code>').replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-violet-400 underline decoration-violet-500/30 underline-offset-2">$1</a>').replace(/• /g, '• ') }} />
                            </div>
                            
                            {/* Reexplain controls - appear on hover */}
                            <div className="mt-4 flex flex-wrap gap-2 opacity-0 transition-opacity group-hover:opacity-100 border-t border-default pt-3">
                                <span className="flex items-center gap-1 text-xs text-text-muted mr-2"><Sparkle size={14} className="text-violet-400" /> Explain it differently:</span>
                                {["analogy", "code", "formal"].map((style) => (
                                    <Button 
                                        key={style}
                                        onClick={() => handleReexplain(index, style)} 
                                        disabled={reexplainingChunkId === chunk.id}
                                        className="h-7 rounded-md border border-default bg-surface-elevated px-3 text-[10px] text-text-secondary hover:bg-surface-hover hover:text-white"
                                    >
                                        {reexplainingChunkId === chunk.id ? "Generating..." : style}
                                    </Button>
                                ))}
                            </div>
                            {reexplainingChunkId === chunk.id && (
                                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-surface-card/80 backdrop-blur-sm">
                                    <CircleNotch size={24} className="animate-spin text-violet-500" />
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>

                {/* Bottom actions */}
                <div className="flex items-center justify-between rounded-xl border border-default bg-surface-card px-5 py-4">
                    <div className="flex gap-2">
                        <Button onClick={() => setShowTutor(!showTutor)} className="flex items-center gap-2 rounded-lg border border-default bg-transparent px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover">
                            <ChatsCircle size={16} />{showTutor ? "Hide" : "Ask"} AI Tutor
                        </Button>
                        <Link href={`/courses/${courseId}/assessment`}>
                            <Button className="flex items-center gap-2 rounded-lg border border-default bg-transparent px-4 py-2 text-sm text-text-secondary hover:bg-surface-hover">
                                <Exam size={16} />Practice Quiz
                            </Button>
                        </Link>
                    </div>
                    <Button onClick={handleComplete} disabled={isCompleted || completing} className={`flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium ${isCompleted ? "bg-emerald-500/10 text-emerald-400" : "bg-white text-black hover:bg-white/90"}`}>
                        {isCompleted ? <><CheckCircle size={16} weight="fill" />Completed</> : completing ? "Marking…" : <>Mark Complete <ArrowRight size={14} /></>}
                    </Button>
                </div>
            </div>

            {/* AI Tutor sidebar */}
            {showTutor && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="sticky top-6 h-[calc(100vh-120px)] w-[40%] flex flex-col rounded-xl border border-default bg-surface-card">
                    <div className="flex items-center gap-2 border-b border-default px-4 py-3">
                        <ChatsCircle size={18} className="text-violet-400" />
                        <span className="text-sm font-medium text-text-secondary">AI Tutor</span>
                        <span className="ml-auto text-xs text-text-faint">Context: {lesson.title}</span>
                    </div>
                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                        {chatMessages.map((msg, i) => (
                            <ChatBubble key={i} role={msg.role} content={msg.content} index={i} />
                        ))}
                        {sending && <ChatBubble role="ASSISTANT" content="" isStreaming index={chatMessages.length} />}
                    </div>
                    <div className="border-t border-default p-3">
                        <div className="flex gap-2">
                            <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSendMessage()} placeholder="Ask about this lesson..." className="flex-1 rounded-lg border border-default bg-surface-elevated px-3 py-2 text-sm text-white placeholder:text-text-faint focus:border-white/[0.15] focus:outline-none" />
                            <Button onClick={handleSendMessage} disabled={!chatInput.trim() || sending} className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-30">Send</Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    )
}
