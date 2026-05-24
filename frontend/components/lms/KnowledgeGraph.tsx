"use client";

import { useRef, useState, useCallback, useMemo, useEffect } from "react";
import ForceGraph2D, { ForceGraphMethods } from "react-force-graph-2d";
import { useTheme } from "next-themes";
import { ConceptDetailPanel } from "./ConceptDetailPanel";
import { getConceptDetail } from "@/lib/api";
import type { KnowledgeMapResponse, ConceptNode, ConceptDetail } from "@/lib/types";

interface KnowledgeGraphProps {
    userId: string;
    courseId: string;
    initialData: KnowledgeMapResponse;
    showStats?: boolean;
}

const COLORS = {
    mastered: "#10b981",    // emerald-500
    proficient: "#06b6d4",  // cyan-500
    learning: "#f59e0b",    // amber-500
    not_started: "rgba(255,255,255,0.15)", // faint white
    text: "#ffffff",
    textMuted: "rgba(255,255,255,0.5)",
    bg: "#0c0d0f"
};

export function KnowledgeGraph({ userId, courseId, initialData, showStats = false }: KnowledgeGraphProps) {
    const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const containerRef = useRef<HTMLDivElement>(null);

    const [selectedConcept, setSelectedConcept] = useState<ConceptDetail | null>(null);
    const [hoverNode, setHoverNode] = useState<ConceptNode | null>(null);

    // Resize observer
    useEffect(() => {
        if (!containerRef.current) return;
        const resizeObserver = new ResizeObserver(entries => {
            if (entries[0]) {
                const { width, height } = entries[0].contentRect;
                setDimensions({ width, height });
            }
        });
        resizeObserver.observe(containerRef.current);
        return () => resizeObserver.disconnect();
    }, []);

    // Graph Data formatting for react-force-graph
    const graphData = useMemo(() => {
        const nodes = initialData.nodes.map(n => ({ ...n, val: 1 }));
        const links = initialData.edges.map(e => ({
            source: e.source,
            target: e.target,
            value: e.weight
        }));
        return { nodes, links };
    }, [initialData]);

    const handleNodeClick = useCallback(async (node: any) => {
        // Zoom to node (Obsidian focus mode style)
        fgRef.current?.centerAt(node.x, node.y, 1000);
        fgRef.current?.zoom(2.5, 1000);

        // Fetch details
        try {
            const detail = await getConceptDetail(userId, node.id);
            setSelectedConcept(detail);
        } catch (e) {
            console.error("Failed to load concept details", e);
        }
    }, [userId]);

    // Canvas node rendering
    const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const isHovered = node === hoverNode;
        const isSelected = selectedConcept?.id === node.id;
        
        // Size scales with connections (degree) - simplified here to base size
        const baseR = 4;
        const r = (isHovered || isSelected) ? baseR * 1.5 : baseR;

        // Colors & Glow
        const color = COLORS[node.masteryLevel as keyof typeof COLORS] || COLORS.not_started;
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, 2 * Math.PI, false);
        ctx.fillStyle = color;
        
        // Add glow for mastered/proficient
        if (node.masteryLevel === 'mastered' || node.masteryLevel === 'proficient' || isHovered) {
            ctx.shadowColor = color;
            ctx.shadowBlur = (isHovered ? 15 : 10) * globalScale;
        } else {
            ctx.shadowBlur = 0;
        }
        
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Draw Label
        // Only draw labels if zoomed in enough, or if it's hovered/mastered
        const showLabel = globalScale > 1.5 || isHovered || isSelected || node.masteryLevel === 'mastered';
        
        if (showLabel) {
            const fontSize = 12 / globalScale;
            ctx.font = `${isHovered ? 'bold ' : ''}${fontSize}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = isHovered ? COLORS.text : COLORS.textMuted;
            ctx.fillText(node.name, node.x, node.y + r + (8 / globalScale));
        }
    }, [hoverNode, selectedConcept]);

    // Particles on links from mastered to others
    const getLinkParticleWidth = useCallback(() => 2, []);
    const getLinkParticleColor = useCallback((link: any) => {
        // If source is mastered, emit green particles
        const sourceNode = typeof link.source === 'object' ? link.source : initialData.nodes.find(n => n.id === link.source);
        if (sourceNode?.masteryLevel === 'mastered') return COLORS.mastered;
        if (sourceNode?.masteryLevel === 'proficient') return COLORS.proficient;
        return 'rgba(255,255,255,0.2)';
    }, [initialData.nodes]);

    return (
        <div ref={containerRef} className="relative w-full h-full bg-[#0c0d0f] rounded-2xl overflow-hidden">
            {showStats && initialData.stats && (
                <div className="absolute top-4 left-4 z-10 flex gap-4 px-4 py-2 bg-[#101113]/80 backdrop-blur-md rounded-xl border border-white/5 shadow-lg">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        <span className="text-xs font-medium text-text-secondary">{initialData.stats.mastered} Mastered</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                        <span className="text-xs font-medium text-text-secondary">{initialData.stats.proficient} Proficient</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <span className="text-xs font-medium text-text-secondary">{initialData.stats.learning} Learning</span>
                    </div>
                </div>
            )}

            <ForceGraph2D
                ref={fgRef}
                width={dimensions.width}
                height={dimensions.height}
                graphData={graphData}
                backgroundColor={COLORS.bg}
                
                // Forces tuning for Obsidian feel
                d3VelocityDecay={0.15}
                d3AlphaDecay={0.02}
                
                // Link styling
                linkColor={() => "rgba(255,255,255,0.05)"}
                linkWidth={(link: any) => link.value || 1}
                linkDirectionalParticles={2}
                linkDirectionalParticleWidth={getLinkParticleWidth}
                linkDirectionalParticleColor={getLinkParticleColor}
                linkDirectionalParticleSpeed={0.005}
                
                // Node rendering
                nodeCanvasObject={paintNode}
                nodePointerAreaPaint={(node, color, ctx) => {
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.arc(node.x as number, node.y as number, 10, 0, 2 * Math.PI, false);
                    ctx.fill();
                }}
                
                // Interactions
                onNodeHover={(node: any) => {
                    setHoverNode(node || null);
                    // document.body.style.cursor = node ? 'pointer' : 'default'; // Buggy in react sometimes
                }}
                onNodeClick={handleNodeClick}
                
                // Cool entrance animation
                warmupTicks={50}
                cooldownTicks={100}
            />

            {/* Concept Detail Side Panel */}
            <ConceptDetailPanel 
                concept={selectedConcept} 
                onClose={() => {
                    setSelectedConcept(null);
                    fgRef.current?.zoomToFit(1000, 50);
                }} 
            />
        </div>
    );
}
