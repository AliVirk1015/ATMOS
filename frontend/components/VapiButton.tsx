'use client'

import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import Vapi from '@vapi-ai/web'
import {
    Microphone, MicrophoneSlash, Phone, PhoneDisconnect,
    Waveform, Spinner, Warning,
} from '@phosphor-icons/react'

export interface TranscriptEntry {
    role: 'user' | 'assistant'
    text: string
    timestamp: Date
    isFinal: boolean
}

interface VapiTutorButtonProps {
    onTranscriptUpdate?: (transcript: TranscriptEntry[]) => void
    onStatusChange?: (status: VapiStatus) => void
}

export type VapiStatus = 'idle' | 'connecting' | 'active' | 'error'

export default function VapiTutorButton({ onTranscriptUpdate, onStatusChange }: VapiTutorButtonProps) {
    const [status, setStatus] = useState<VapiStatus>('idle')
    const [isMuted, setIsMuted] = useState(false)
    const [volumeLevel, setVolumeLevel] = useState(0)
    const [callDuration, setCallDuration] = useState(0)
    const transcriptRef = useRef<TranscriptEntry[]>([])
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    const vapi = useMemo(() => {
        const key = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY
        if (!key) return null
        return new Vapi(key)
    }, [])

    const updateStatus = useCallback((s: VapiStatus) => {
        setStatus(s)
        onStatusChange?.(s)
    }, [onStatusChange])

    const pushTranscript = useCallback((entry: TranscriptEntry) => {
        // Replace last entry of same role if the last entry was not final
        const prev = transcriptRef.current
        if (prev.length > 0) {
            const last = prev[prev.length - 1]
            if (last.role === entry.role && !last.isFinal) {
                transcriptRef.current = [...prev.slice(0, -1), entry]
                onTranscriptUpdate?.([...transcriptRef.current])
                return
            }
        }
        transcriptRef.current = [...prev, entry]
        onTranscriptUpdate?.([...transcriptRef.current])
    }, [onTranscriptUpdate])

    useEffect(() => {
        if (!vapi) return

        vapi.on('call-start', () => {
            updateStatus('active')
            setCallDuration(0)
            timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000)
        })

        vapi.on('call-end', () => {
            updateStatus('idle')
            setIsMuted(false)
            setVolumeLevel(0)
            if (timerRef.current) clearInterval(timerRef.current)
        })

        vapi.on('speech-start', () => {
            setVolumeLevel(0.7)
        })

        vapi.on('speech-end', () => {
            setVolumeLevel(0)
        })

        vapi.on('volume-level', (level: number) => {
            setVolumeLevel(level)
        })

        vapi.on('message', (msg: any) => {
            if (msg.type === 'transcript') {
                pushTranscript({
                    role: msg.role === 'assistant' ? 'assistant' : 'user',
                    text: msg.transcript,
                    timestamp: new Date(),
                    isFinal: msg.transcriptType === 'final',
                })
            }
        })

        vapi.on('error', (e: any) => {
            console.error('Vapi error', e)
            updateStatus('error')
            if (timerRef.current) clearInterval(timerRef.current)
        })

        return () => {
            try { vapi.stop() } catch { }
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [vapi, updateStatus, pushTranscript])

    const startCall = async () => {
        if (!vapi) return
        const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID
        if (!assistantId) return
        updateStatus('connecting')
        transcriptRef.current = []
        onTranscriptUpdate?.([])
        try {
            await vapi.start(assistantId)
        } catch {
            updateStatus('error')
        }
    }

    const endCall = async () => {
        if (!vapi) return
        try { await vapi.stop() } catch { }
        updateStatus('idle')
        if (timerRef.current) clearInterval(timerRef.current)
    }

    const toggleMute = () => {
        if (!vapi) return
        const next = !isMuted
        vapi.setMuted(next)
        setIsMuted(next)
    }

    const formatDuration = (s: number) => {
        const min = Math.floor(s / 60)
        const sec = s % 60
        return `${min}:${sec.toString().padStart(2, '0')}`
    }

    const isActive = status === 'active'
    const isConnecting = status === 'connecting'

    if (!vapi) {
        return (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-400">
                <Warning size={16} /> VAPI key not configured
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center gap-6">
            {/* Visualizer ring */}
            <div className="relative flex items-center justify-center">
                {/* Outer pulse rings */}
                <AnimatePresence>
                    {isActive && (
                        <>
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1 + volumeLevel * 0.5, opacity: 0.15 - volumeLevel * 0.05 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                transition={{ duration: 0.15 }}
                                className="absolute h-40 w-40 rounded-full bg-violet-500"
                            />
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1.1 + volumeLevel * 0.3, opacity: 0.08 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                transition={{ duration: 0.2, delay: 0.05 }}
                                className="absolute h-48 w-48 rounded-full bg-violet-500"
                            />
                        </>
                    )}
                </AnimatePresence>

                {/* Connecting animation */}
                {isConnecting && (
                    <motion.div
                        animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.1, 0.2] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute h-40 w-40 rounded-full bg-violet-500"
                    />
                )}

                {/* Main button */}
                <motion.button
                    onClick={() => isActive || isConnecting ? endCall() : startCall()}
                    disabled={isConnecting}
                    whileTap={{ scale: 0.95 }}
                    className={`relative z-10 flex h-28 w-28 items-center justify-center rounded-full shadow-2xl transition-all duration-300 ${
                        isActive
                            ? 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/25 hover:shadow-red-500/40'
                            : isConnecting
                                ? 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/25 cursor-wait'
                                : 'bg-gradient-to-br from-violet-500 to-purple-600 shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105'
                    }`}
                >
                    {isConnecting ? (
                        <Spinner size={36} className="animate-spin text-white" />
                    ) : isActive ? (
                        <PhoneDisconnect size={36} weight="fill" className="text-white" />
                    ) : (
                        <Phone size={36} weight="fill" className="text-white" />
                    )}
                </motion.button>
            </div>

            {/* Status text */}
            <div className="text-center">
                <p className={`text-sm font-medium ${isActive ? 'text-emerald-400' : isConnecting ? 'text-violet-400' : 'text-text-muted'}`}>
                    {isConnecting ? 'Connecting...' : isActive ? 'Lesson in progress' : 'Tap to start voice lesson'}
                </p>
                {isActive && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="mt-1 font-mono text-xs text-text-faint">
                        {formatDuration(callDuration)}
                    </motion.p>
                )}
            </div>

            {/* Controls (visible during call) */}
            <AnimatePresence>
                {isActive && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                        className="flex items-center gap-3">
                        <button onClick={toggleMute}
                            className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all ${
                                isMuted
                                    ? 'border-red-500/30 bg-red-500/10 text-red-400'
                                    : 'border-default bg-surface-hover text-text-muted hover:bg-surface-active'
                            }`}>
                            {isMuted ? <MicrophoneSlash size={20} weight="fill" /> : <Microphone size={20} weight="fill" />}
                        </button>

                        {/* Volume indicator */}
                        <div className="flex items-center gap-1">
                            <Waveform size={14} className="text-text-faint" />
                            <div className="flex h-4 items-end gap-[2px]">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <motion.div key={i}
                                        animate={{ height: volumeLevel > i * 0.2 ? 4 + volumeLevel * 12 : 3 }}
                                        className={`w-[3px] rounded-full transition-colors ${
                                            volumeLevel > i * 0.2 ? 'bg-emerald-400' : 'bg-white/10'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}