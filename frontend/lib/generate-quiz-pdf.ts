import jsPDF from "jspdf"

interface QuizQuestion {
    question: string
    options: string[]
    correctIndex: number
    explanation: string
}

/**
 * Generate a styled PDF document of quiz questions with answers.
 * Uses only built-in fonts (Helvetica family) for maximum compatibility.
 */
export function generateQuizPDF(
    questions: QuizQuestion[],
    userAnswers: Record<number, number>,
    score: number,
    courseName?: string,
) {
    const doc = new jsPDF({ unit: "mm", format: "a4" })
    const pageW = doc.internal.pageSize.getWidth()
    const pageH = doc.internal.pageSize.getHeight()
    const marginL = 20
    const marginR = 20
    const contentW = pageW - marginL - marginR
    let y = 0

    const COLORS = {
        primary: [88, 80, 236] as [number, number, number],      // violet
        correct: [52, 211, 153] as [number, number, number],      // emerald
        wrong: [248, 113, 113] as [number, number, number],       // red
        dark: [20, 20, 30] as [number, number, number],           // near-black
        muted: [120, 120, 140] as [number, number, number],       // grey
        light: [240, 240, 248] as [number, number, number],       // off-white
        white: [255, 255, 255] as [number, number, number],
    }

    // ── Helper: check page overflow ──────────────────────────────────────
    function checkPage(needed: number) {
        if (y + needed > pageH - 20) {
            doc.addPage()
            y = 20
        }
    }

    // ── Helper: wrap text and return line array ──────────────────────────
    function wrapText(text: string, maxWidth: number): string[] {
        return doc.splitTextToSize(text, maxWidth) as string[]
    }

    // ── Header ───────────────────────────────────────────────────────────
    // Background stripe
    doc.setFillColor(...COLORS.primary)
    doc.rect(0, 0, pageW, 48, "F")

    // Title
    doc.setFont("helvetica", "bold")
    doc.setFontSize(22)
    doc.setTextColor(...COLORS.white)
    doc.text("Quiz Results", marginL, 22)

    // Subtitle
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.setTextColor(220, 220, 255)
    const subtitle = courseName ? `Course: ${courseName}` : "AI-Generated Module Quiz"
    doc.text(subtitle, marginL, 30)

    // Date
    doc.setFontSize(8)
    doc.text(`Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, marginL, 37)

    // Score badge
    const scoreText = `${score} / ${questions.length}`
    const pct = Math.round((score / questions.length) * 100)
    const badgeColor = pct >= 70 ? COLORS.correct : COLORS.wrong
    doc.setFillColor(...badgeColor)
    doc.roundedRect(pageW - marginR - 40, 12, 40, 24, 4, 4, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(16)
    doc.setTextColor(...COLORS.white)
    doc.text(scoreText, pageW - marginR - 20, 23, { align: "center" })
    doc.setFontSize(8)
    doc.setFont("helvetica", "normal")
    doc.text(`${pct}%`, pageW - marginR - 20, 31, { align: "center" })

    y = 58

    // ── Questions ────────────────────────────────────────────────────────
    questions.forEach((q, qIndex) => {
        const userAnswer = userAnswers[qIndex]
        const isCorrect = userAnswer === q.correctIndex

        // Estimate block height for page-break check
        const qLines = wrapText(`${qIndex + 1}. ${q.question}`, contentW - 10)
        const estimatedHeight = 16 + qLines.length * 5 + q.options.length * 8 + 18
        checkPage(estimatedHeight)

        // Question number + status indicator
        const statusColor = isCorrect ? COLORS.correct : COLORS.wrong
        doc.setFillColor(...statusColor)
        doc.circle(marginL + 3, y + 1, 3, "F")

        // Question text
        doc.setFont("helvetica", "bold")
        doc.setFontSize(11)
        doc.setTextColor(...COLORS.dark)
        const questionLines = wrapText(`${qIndex + 1}. ${q.question}`, contentW - 10)
        doc.text(questionLines, marginL + 10, y + 3)
        y += questionLines.length * 5 + 4

        // Options
        q.options.forEach((opt, oIndex) => {
            checkPage(10)
            const letter = String.fromCharCode(65 + oIndex)
            const isThisCorrect = oIndex === q.correctIndex
            const isThisUserAnswer = oIndex === userAnswer
            const isThisWrong = isThisUserAnswer && !isThisCorrect

            // Option background
            if (isThisCorrect) {
                doc.setFillColor(240, 253, 244) // light green
                doc.roundedRect(marginL + 8, y - 3.5, contentW - 10, 7, 1.5, 1.5, "F")
            } else if (isThisWrong) {
                doc.setFillColor(254, 242, 242) // light red
                doc.roundedRect(marginL + 8, y - 3.5, contentW - 10, 7, 1.5, 1.5, "F")
            }

            // Letter circle
            if (isThisCorrect) {
                doc.setFillColor(...COLORS.correct)
            } else if (isThisWrong) {
                doc.setFillColor(...COLORS.wrong)
            } else {
                doc.setFillColor(220, 220, 230)
            }
            doc.circle(marginL + 13, y, 2.5, "F")
            doc.setFont("helvetica", "bold")
            doc.setFontSize(7)
            doc.setTextColor(isThisCorrect || isThisWrong ? 255 : 80, isThisCorrect || isThisWrong ? 255 : 80, isThisCorrect || isThisWrong ? 255 : 100)
            doc.text(letter, marginL + 13, y + 1, { align: "center" })

            // Option text
            doc.setFont("helvetica", "normal")
            doc.setFontSize(9)
            doc.setTextColor(...(isThisCorrect ? COLORS.correct : isThisWrong ? COLORS.wrong : COLORS.dark))
            const optLines = wrapText(opt, contentW - 26)
            doc.text(optLines, marginL + 19, y + 1)

            // Indicators
            if (isThisCorrect) {
                doc.setFont("helvetica", "bold")
                doc.setFontSize(7)
                doc.setTextColor(...COLORS.correct)
                doc.text("✓ CORRECT", pageW - marginR - 2, y + 1, { align: "right" })
            } else if (isThisWrong) {
                doc.setFont("helvetica", "bold")
                doc.setFontSize(7)
                doc.setTextColor(...COLORS.wrong)
                doc.text("✗ YOUR ANSWER", pageW - marginR - 2, y + 1, { align: "right" })
            }

            y += Math.max(optLines.length * 4, 7) + 1
        })

        // Explanation
        y += 2
        checkPage(16)
        doc.setFillColor(245, 245, 252)
        const explLines = wrapText(q.explanation, contentW - 22)
        const explH = explLines.length * 4 + 6
        doc.roundedRect(marginL + 8, y - 2, contentW - 10, explH, 2, 2, "F")
        doc.setFont("helvetica", "bold")
        doc.setFontSize(7)
        doc.setTextColor(...COLORS.primary)
        doc.text("EXPLANATION", marginL + 12, y + 2)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(8)
        doc.setTextColor(...COLORS.muted)
        doc.text(explLines, marginL + 12, y + 6)
        y += explH + 6

        // Separator line
        if (qIndex < questions.length - 1) {
            checkPage(8)
            doc.setDrawColor(230, 230, 240)
            doc.setLineWidth(0.3)
            doc.line(marginL, y, pageW - marginR, y)
            y += 8
        }
    })

    // ── Footer on last page ──────────────────────────────────────────────
    doc.setFont("helvetica", "normal")
    doc.setFontSize(7)
    doc.setTextColor(...COLORS.muted)
    doc.text("Generated by atomcamp AI · Powered by Groq", pageW / 2, pageH - 10, { align: "center" })

    // Save
    const filename = `quiz-results-${new Date().toISOString().slice(0, 10)}.pdf`
    doc.save(filename)
}
