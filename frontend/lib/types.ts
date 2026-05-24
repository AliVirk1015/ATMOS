/**
 * TypeScript interfaces matching all backend Prisma / API schemas.
 * These are the shapes returned by the FastAPI endpoints.
 */

// ─── Enums ────────────────────────────────────────────────────────────────────

export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";
export type CourseType = "BOOTCAMP" | "RECORDED_COURSE" | "SELF_PACED";
export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type EnrollmentStatus = "ACTIVE" | "PAUSED" | "COMPLETED" | "DROPPED";
export type ProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type ContentType = "VIDEO" | "TEXT" | "INTERACTIVE" | "QUIZ";
export type AssessmentType = "ADAPTIVE_QUIZ" | "FLASHCARD" | "PRACTICE";
export type ChatRole = "USER" | "ASSISTANT" | "SYSTEM";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type RiskMethodology = "LLM" | "HEURISTIC" | "SKLEARN";
export type NotificationType = "INFO" | "ACHIEVEMENT" | "REMINDER" | "ALERT" | "INSIGHT";

// ─── Auth / User ──────────────────────────────────────────────────────────────

export interface User {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    createdAt: string;
    updatedAt: string;
}

// ─── Student Profile & Gamification ──────────────────────────────────────────

export interface UserProfile {
    id: string;
    userId: string;
    role: Role;
    background: string | null;
    goals: string[];
    preferredLanguage: string;
    learningStyle: string | null;
    xp: number;
    level: number;
    streakDays: number;
    lastActiveAt: string;
    onboarded: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Badge {
    id: string;
    userId: string;
    type: string;
    name: string;
    description: string | null;
    icon: string | null;
    xpReward: number;
    earnedAt: string;
}

// ─── Core Content ────────────────────────────────────────────────────────────

export interface Course {
    id: string;
    title: string;
    slug: string;
    description: string;
    type: CourseType;
    status: CourseStatus;
    price: number;
    duration: string | null;
    language: string;
    thumbnailUrl: string | null;
    tags: string[];
    instructorId: string;
    instructor?: User;
    modules?: Module[];
    moduleCount?: number;
    enrollmentStatus?: EnrollmentStatus | null;
    createdAt: string;
    updatedAt: string;
}

export interface Module {
    id: string;
    courseId: string;
    title: string;
    description: string | null;
    order: number;
    estimatedMinutes: number;
    lessonCount?: number;
    lessons?: Lesson[];
    createdAt: string;
    updatedAt: string;
}

export interface Lesson {
    id: string;
    moduleId: string;
    title: string;
    contentType: ContentType;
    contentUrl: string | null;
    content: string | null;
    duration: number;
    order: number;
    progress?: Progress[];
    createdAt: string;
    updatedAt: string;
}

// ─── Student Journey ─────────────────────────────────────────────────────────

export interface Enrollment {
    id: string;
    userId: string;
    courseId: string;
    status: EnrollmentStatus;
    currentModuleId: string | null;
    enrolledAt: string;
    completedAt: string | null;
    updatedAt: string;
    course?: Course;
}

export interface Progress {
    id: string;
    userId: string;
    lessonId: string;
    status: ProgressStatus;
    score: number | null;
    timeSpentSeconds: number;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface Assessment {
    id: string;
    userId: string;
    moduleId: string;
    type: AssessmentType;
    questions: QuizQuestion[];
    responses: QuizResponse[] | null;
    score: number | null;
    aiFeedback: string | null;
    createdAt: string;
}

export interface QuizQuestion {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    topic: string;
    difficulty: "easy" | "medium" | "hard";
}

export interface QuizResponse {
    questionIndex: number;
    selectedIndex: number;
    isCorrect: boolean;
}

export interface LearningPath {
    id: string;
    userId: string;
    courseId: string;
    moduleOrder: string[];
    recommendations: Recommendation[] | null;
    generatedPath: GeneratedPathNode[] | null;
    createdAt: string;
    updatedAt: string;
}

export interface Recommendation {
    moduleId: string;
    reason: string;
    priority: number;
}

export interface GeneratedPathNode {
    moduleId: string;
    title: string;
    status: ProgressStatus;
    reason: string;
    estimatedMinutes: number;
}

// ─── AI Tutor ────────────────────────────────────────────────────────────────

export interface ChatMessage {
    id: string;
    userId: string;
    role: ChatRole;
    content: string;
    lessonContext: string | null;
    courseId: string | null;
    sources: ChatSource[] | null;
    createdAt: string;
}

export interface ChatSource {
    lessonId: string;
    lessonTitle: string;
    excerpt: string;
    score: number;
}

export interface TutorMemory {
    soul: string;
    personality: string;
    progress: string;
    context: string;
}

// ─── Instructor Intelligence ─────────────────────────────────────────────────

export interface RiskAssessment {
    id: string;
    userId: string;
    riskLevel: RiskLevel;
    confidence: number;
    factors: RiskFactor[];
    methodology: RiskMethodology;
    recommendation: string | null;
    assessedAt: string;
    user?: User;
}

export interface RiskFactor {
    name: string;
    value: number;
    weight: number;
    description: string;
}

export interface RiskDetail extends RiskAssessment {
    classAverage: Record<string, number>;
    history: RiskAssessment[];
}

export interface StudyGroup {
    id: string;
    courseId: string;
    name: string;
    studentIds: string[];
    matchReason: MatchReason | null;
    createdAt: string;
    students?: User[];
}

export interface MatchReason {
    strategy: string;
    complementarySkills: string[];
    description: string;
}

export interface InstructorInsight {
    id: string;
    instructorId: string;
    courseId: string;
    insight: string;
    category: string;
    severity: "info" | "warning" | "critical";
    isRead: boolean;
    createdAt: string;
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface PlatformMetric {
    id: string;
    metric: string;
    value: number;
    period: string;
    recordedAt: string;
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    link: string | null;
    read: boolean;
    createdAt: string;
}

// ─── Composite / API Response types ──────────────────────────────────────────

export interface StudentDashboard {
    profile: UserProfile;
    enrollments: Enrollment[];
    learningPath: LearningPath | null;
    recentProgress: Progress[];
    badges: Badge[];
    overallProgressPercent: number;
    currentModule: Module | null;
    recommendedLessons: Lesson[];
    heuristicScore?: number;
}

export interface GamificationProfile {
    xp: number;
    level: number;
    nextLevelXp: number;
    badges: Badge[];
    streakDays: number;
    lastActiveAt: string;
}

export interface InstructorAnalytics {
    courseId: string;
    totalStudents: number;
    avgProgress: number;
    completionRate: number;
    atRiskCount: number;
    students: StudentSummary[];
    insights: InstructorInsight[];
}

export interface StudentSummary {
    userId: string;
    name: string;
    email: string;
    progressPercent: number;
    riskLevel: RiskLevel | null;
    lastActiveAt: string;
    currentModule: string | null;
}

export type MasteryLevel = "not_started" | "learning" | "proficient" | "mastered";
export type ConceptCategory = "core" | "applied" | "tool" | "theory";
export type EdgeRelationship = "prerequisite" | "related" | "builds_on";

export interface ConceptNode {
    id: string;
    name: string;
    category: ConceptCategory;
    moduleId: string | null;
    moduleName: string | null;
    mastery: number;
    attempts: number;
    correct: number;
    lastTestedAt: string | null;
    masteryLevel: MasteryLevel;
}

export interface ConceptEdge {
    source: string;
    target: string;
    relationship: EdgeRelationship;
    weight: number;
}

export interface KnowledgeMapStats {
    totalConcepts: number;
    mastered: number;
    proficient: number;
    learning: number;
    notStarted: number;
    overallMastery: number;
}

export interface KnowledgeMapResponse {
    nodes: ConceptNode[];
    edges: ConceptEdge[];
    stats: KnowledgeMapStats;
}

export interface ConceptDetail extends ConceptNode {
    description: string | null;
    prerequisites: ConceptNode[];
    leadsTo: ConceptNode[];
    relatedLessons: { id: string; title: string; moduleId: string }[];
}

// ─── Talent Detection ────────────────────────────────────────────────────────

export type TalentLevel = "HIGH" | "EMERGING" | "STANDARD";

export interface TalentFactor {
    name: string;
    value: number;
    weight: number;
    description: string;
}

export interface TalentSpotResult {
    userId: string;
    name: string;
    email: string;
    talentLevel: TalentLevel;
    compositeScore: number;
    confidence: number;
    factors: TalentFactor[];
    recommendation: string;
}

// ─── Onboarding API response types ──────────────────────────────────────────

export interface OnboardingStartResponse {
    assessment_id: string;
    question: OnboardingQuestion;
    question_number: number;
    total_questions: number;
    course_id?: string;
    course_title?: string;
}

export interface OnboardingAnswerResponse {
    question: OnboardingQuestion | null;
    correct: boolean;
    explanation: string;
    is_complete: boolean;
    question_number: number;
    total_questions: number;
    path_generated: boolean;
}

export interface OnboardingQuestion {
    question: string;
    options: string[];
    correct_index: number;
    topic: string;
    difficulty: string;
    explanation: string;
}
