"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { PaperPlaneTilt, Robot, Sparkle, BookOpen, Brain } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { ChatBubble } from "@/components/lms";
import { TutorMemoryPanel } from "@/components/lms/TutorMemoryPanel";
import type { ChatRole, TutorMemory } from "@/lib/types";
import { getCourses, sendTutorMessage, getTutorMemory, ApiError } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader } from "@/components/lms/PageLoader";
import { useSession } from "@/lib/auth-client";

interface Message {
    role: ChatRole;
    content: string;
    sources?: { lessonTitle: string; moduleTitle: string; content: string; distance: number }[];
}

interface Course { id: string; title: string }

const welcome: Message[] = [
    { role: "ASSISTANT", content: "I'm your AI learning companion — a Hermes-style tutor that grows alongside you.\n\nThe more we talk, the better I understand your learning style, strengths, and challenges. I adapt my explanations to fit you.\n\nSelect a course below for context, then ask me anything!" },
];

const quickPrompts = [
    "Explain overfitting in simple terms",
    "What is a DataFrame in Pandas?",
    "How does backpropagation work?",
    "Compare supervised and unsupervised learning",
];

export default function TutorPage() {
    const { data: session } = useSession();
    const userId = session?.user?.id ?? "";

    const { data: coursesData, loading: coursesLoading } = useApi(() => getCourses(), []);
    const courses = coursesData?.courses?.map((c: { id: string; title: string }) => ({ id: c.id, title: c.title })) ?? [];

    const [messages, setMessages] = useState<Message[]>(welcome);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
    const [memory, setMemory] = useState<TutorMemory | null>(null);
    const [memoryLoading, setMemoryLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    useEffect(() => {
        if (userId) {
            setMemoryLoading(true);
            getTutorMemory(userId)
                .then(setMemory)
                .catch(() => {})
                .finally(() => setMemoryLoading(false));
        }
    }, [userId]);

    const handleSend = async () => {
        if (!input.trim() || sending) return;
        const msg = input.trim();
        const lastMsg = messages[messages.length - 1];
        const lastExchange = messages.length >= 2
            ? { userMessage: messages[messages.length - 2]?.content ?? "", assistantResponse: lastMsg?.content ?? "" }
            : undefined;

        setMessages((p) => [...p, { role: "USER" as ChatRole, content: msg }]);
        setInput("");
        setSending(true);

        try {
            const data = await sendTutorMessage(msg, userId, selectedCourse ?? undefined, undefined, lastExchange);
            setMessages((p) => [...p, {
                role: "ASSISTANT" as ChatRole,
                content: data.response ?? "No response",
                sources: data.sources ?? [],
            }]);
        } catch (e: unknown) {
            const errMsg = e instanceof ApiError ? e.detail : e instanceof Error ? e.message : "Unknown error";
            setMessages((p) => [...p, {
                role: "ASSISTANT" as ChatRole,
                content: `Sorry, I couldn't reach the backend: ${errMsg}.`,
            }]);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-120px)] flex-col">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20">
                        <Robot size={22} weight="fill" className="text-violet-400" />
                    </div>
                    <div>
                        <h1 className="font-heading text-lg font-bold text-white">AI Tutor</h1>
                        <p className="flex items-center gap-1.5 text-xs text-text-ghost">
                            <motion.span
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="flex h-2 w-2 rounded-full bg-violet-400"
                            />
                            Hermes-style · Learns alongside you
                        </p>
                    </div>
                </div>
                {courses.length > 0 && (
                    <select value={selectedCourse ?? ""} onChange={(e) => setSelectedCourse(e.target.value || null)}
                        className="rounded-lg border border-default bg-surface-elevated px-3 py-2 text-xs text-text-secondary focus:border-white/[0.15] focus:outline-none">
                        <option value="">All courses</option>
                        {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                )}
            </motion.div>

            <div className="flex flex-1 gap-4 overflow-hidden">
                <div className="flex-1 flex flex-col min-w-0">
                    <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-default bg-white/[0.01] p-4">
                        {messages.map((msg, i) => (
                            <div key={i}>
                                <ChatBubble role={msg.role} content={msg.content} index={i} />
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="ml-10 mt-2 flex flex-wrap gap-1.5">
                                        {msg.sources.slice(0, 3).map((src, si) => (
                                            <span key={si} className="flex items-center gap-1 rounded-full border border-default bg-surface-card px-2 py-0.5 text-xs text-text-ghost">
                                                <BookOpen size={10} /> {src.lessonTitle}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {sending && <ChatBubble role="ASSISTANT" content="" isStreaming index={messages.length} />}

                        {messages.length <= 1 && (
                            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-6">
                                <p className="mb-3 flex items-center gap-2 text-xs text-text-faint">
                                    <Sparkle size={12} /> Try asking
                                </p>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {quickPrompts.map((prompt, i) => (
                                        <button key={i} onClick={() => setInput(prompt)}
                                            className="rounded-lg border border-default bg-surface-card px-4 py-3 text-left text-xs text-text-muted hover:border-hover hover:bg-surface-hover">
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>

                    <div className="mt-3 flex gap-2">
                        <input value={input} onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                            placeholder="Ask me anything about your courses..."
                            className="flex-1 rounded-xl border border-default bg-surface-elevated px-4 py-3 text-sm text-white placeholder:text-text-faint focus:border-white/[0.15] focus:outline-none" />
                        <Button onClick={handleSend} disabled={!input.trim() || sending}
                            className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-30">
                            <PaperPlaneTilt size={18} weight="fill" />
                        </Button>
                    </div>
                </div>

                <div className="w-72 shrink-0 overflow-y-auto">
                    <div className="mb-3 flex items-center gap-2">
                        <Brain size={14} className="text-violet-400" />
                        <span className="text-xs font-medium text-text-subtle uppercase tracking-wide">My Tutor Knows</span>
                    </div>
                    <TutorMemoryPanel memory={memory} loading={memoryLoading} />
                </div>
            </div>
        </div>
    );
}