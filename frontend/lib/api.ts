/**
 * Typed API client for the FastAPI backend.
 * All requests are routed through this wrapper for consistent
 * base URL resolution, auth headers, and error handling.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

// ── Error type ───────────────────────────────────────────────────────────────

export class ApiError extends Error {
    status: number;
    detail: string;

    constructor(status: number, detail: string) {
        super(detail);
        this.name = "ApiError";
        this.status = status;
        this.detail = detail;
    }
}

// ── Core fetch wrapper ───────────────────────────────────────────────────────

interface FetchOptions extends Omit<RequestInit, "body"> {
    body?: unknown;
    params?: Record<string, string | number | boolean | undefined>;
}

interface CacheEntry {
    promise: Promise<any>;
    timestamp: number;
}
const apiCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

async function request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { body, params, headers: customHeaders, ...rest } = options;
    const method = rest.method || "GET";

    let url = `${API_BASE}${endpoint}`;
    if (params) {
        const sp = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined) sp.append(key, String(value));
        }
        const qs = sp.toString();
        if (qs) url += `?${qs}`;
    }

    // Clear cache on mutation
    if (method !== "GET") {
        apiCache.clear();
    }

    const cacheKey = url;
    if (method === "GET") {
        const cached = apiCache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
            return cached.promise;
        }
    }

    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(customHeaders as Record<string, string>),
    };

    const fetchPromise = fetch(url, {
        ...rest,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: "include",
    }).then(async (response) => {
        if (!response.ok) {
            let detail = response.statusText;
            try {
                const errorBody = await response.json();
                detail = errorBody.detail ?? errorBody.message ?? detail;
            } catch {
                // Could not parse error body — use statusText
            }
            throw new ApiError(response.status, detail);
        }
        if (response.status === 204) return undefined as T;
        return response.json() as Promise<T>;
    }).catch(error => {
        if (method === "GET") apiCache.delete(cacheKey);
        throw error;
    });

    if (method === "GET") {
        apiCache.set(cacheKey, { promise: fetchPromise, timestamp: Date.now() });
    }

    return fetchPromise;
}

// ── Convenience methods ───────────────────────────────────────────────────────

export const api = {
    get: <T>(endpoint: string, params?: FetchOptions["params"]) =>
        request<T>(endpoint, { method: "GET", params }),

    post: <T>(endpoint: string, body?: unknown, options?: Omit<FetchOptions, "body">) =>
        request<T>(endpoint, { method: "POST", body, ...options }),

    put: <T>(endpoint: string, body?: unknown) =>
        request<T>(endpoint, { method: "PUT", body }),

    delete: <T>(endpoint: string) =>
        request<T>(endpoint, { method: "DELETE" }),
};

// ── Typed API functions grouped by domain ────────────────────────────────────

import type {
    Course,
    Module,
    Lesson,
    UserProfile,
    GamificationProfile,
    StudentDashboard,
    Assessment,
    ChatMessage,
    RiskAssessment,
    RiskDetail,
    StudyGroup,
    PlatformMetric,
    QuizQuestion,
    Badge,
    OnboardingStartResponse,
    OnboardingAnswerResponse,
    OnboardingQuestion,
    KnowledgeMapResponse,
    ConceptDetail,
    TalentSpotResult,
} from "@/lib/types";

// ── Response shape wrappers matching FastAPI response_models ─────────────────

export interface CourseListResponse {
    courses: Course[];
    total: number;
}

export interface ModuleWithAdaptive extends Module {
    adaptiveOrder: number | null;
    isAdapted: boolean;
}

export interface ModuleListResponse {
    courseId: string;
    modules: ModuleWithAdaptive[];
    isAdaptiveOrder: boolean;
}

export interface LessonWithStatus extends Lesson {
    progressStatus: string | null;
}

export interface LessonListResponse {
    courseId: string;
    moduleId: string;
    lessons: LessonWithStatus[];
}

export interface AdminMetricsResponse {
    metrics: PlatformMetric[];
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

export interface StudentSummary {
    userId: string;
    name: string;
    email: string;
    progressPercent: number;
    heuristicScore?: number;
    riskLevel: string | null;
    lastActiveAt: string | null;
    currentModule: string | null;
}

// ── Onboarding & Assessment ──────────────────────────────────────────────────

export async function startOnboarding(userId: string, courseId?: string) {
    return api.post<OnboardingStartResponse>("/onboarding/start", undefined, {
        params: { userId, courseId },
    });
}

export async function submitOnboardingAnswer(
    assessmentId: string,
    userId: string,
    questionIndex: number,
    selectedIndex: number,
) {
    return api.post<OnboardingAnswerResponse>("/onboarding/answer", undefined, {
        params: { assessmentId, userId, questionIndex, selectedIndex },
    });
}

export async function submitQuizAssessment(data: {
    userId: string;
    moduleId: string;
    type: string;
    questions: { question: string; options: string[]; correctIndex: number; explanation: string }[];
    responses: { questionIndex: number; selectedIndex: number; isCorrect: boolean }[];
    score: number;
}) {
    return api.post<{
        assessment: { id: string };
        xpAwarded: { xp: number; level: number; xpAwarded: number; action: string } | null;
        badgesEarned: Badge[];
    }>("/assessments/submit", data);
}

export async function getLearningPath(userId: string) {
    return api.get<{ paths: any[] }>(`/learning-path/${userId}`);
}

// ── Courses & Progress ───────────────────────────────────────────────────────

export async function getCourses(filters?: {
    type?: string;
    language?: string;
    status?: string;
}) {
    return api.get<CourseListResponse>("/courses", filters);
}

export async function getCourseModules(courseId: string) {
    return api.get<ModuleListResponse>(`/courses/${courseId}/modules`);
}

export async function getModuleLessons(courseId: string, moduleId: string) {
    return api.get<LessonListResponse>(`/courses/${courseId}/modules/${moduleId}/lessons`);
}

export async function enrollInCourse(courseId: string, userId: string) {
    return api.post<{ enrollment: { id: string } }>(
        `/enroll/${courseId}`, undefined, { params: { userId } },
    );
}

export async function updateProgress(
    userId: string,
    lessonId: string,
    data: { status: string; score?: number; timeSpentSeconds?: number },
) {
    return api.post<{
        progress: { id: string };
        xpAwarded: { xp: number; level: number; xpAwarded: number; action: string } | null;
        badgesEarned: Badge[];
    }>("/progress", undefined, { params: { userId, lessonId, ...data } } as any);
}

export async function getStudentDashboard(userId: string) {
    return api.get<StudentDashboard>(`/dashboard/student/${userId}`);
}

// ── AI Tutor ─────────────────────────────────────────────────────────────────

export async function sendTutorMessage(
    message: string,
    userId: string,
    courseId?: string,
    lessonContext?: string,
    lastExchange?: { userMessage: string; assistantResponse: string },
) {
    return api.post<{
        response: string;
        sources: { lessonTitle: string; moduleTitle: string; content: string; distance: number }[];
    }>("/tutor/chat", {
        message,
        userId,
        courseId,
        lessonContext,
        lastExchange,
    });
}

export interface TutorMemory {
    soul: string;
    personality: string;
    progress: string;
    context: string;
}

export async function getTutorMemory(userId: string) {
    return api.get<TutorMemory>(`/tutor/memory/${userId}`);
}

export function connectTutorWS(): WebSocket {
    const wsBase = API_BASE.replace(/^http/, "ws").replace(/\/api$/, "");
    return new WebSocket(`${wsBase}/api/ws/tutor`);
}

// ── Content Generation ───────────────────────────────────────────────────────

export async function generateQuiz(moduleId: string, userId?: string) {
    const params = new URLSearchParams({ moduleId });
    if (userId) params.append("userId", userId);
    return api.post<{ questions: { question: string; options: string[]; correctIndex: number; explanation: string; topic: string; difficulty: "easy" | "medium" | "hard" }[] }>(
        `/content/generate-quiz?${params.toString()}`,
    );
}

export async function generateFlashcards(lessonId: string) {
    return api.post<{ flashcards: { front: string; back: string }[] }>(
        `/content/generate-flashcards?lessonId=${lessonId}`,
    );
}

export async function generateExercises(lessonId: string) {
    return api.post<{ exercises: { problem: string; solution: string }[] }>(
        `/content/generate-exercises?lessonId=${lessonId}`,
    );
}

export async function getLessonContent(lessonId: string, userId?: string) {
    const params = userId ? { userId } : undefined;
    return api.get<{ lesson: any; chunks: any[]; appliedTier: string; heuristicScore: number }>(`/lessons/${lessonId}`, params);
}

export async function reexplainChunk(chunkContent: string, style: string, userId?: string, lessonTitle?: string) {
    return api.post<{ content: string }>("/reexplain", { chunkContent, style, userId, lessonTitle });
}

// ── Analytics & Intelligence ─────────────────────────────────────────────────

export async function getInstructorAnalytics(courseId: string) {
    return api.get<InstructorAnalytics>("/analytics/instructor", { courseId });
}

export async function generateInsights(courseId: string) {
    return api.post<{ insights: InstructorInsight[] }>("/insights/generate", { courseId });
}

export async function getKnowledgeMap(userId: string, courseId: string) {
    return api.get<KnowledgeMapResponse>(`/knowledge-map/${userId}/${courseId}`);
}

export async function getConceptDetail(userId: string, conceptId: string) {
    return api.get<ConceptDetail>(`/knowledge-map/${userId}/concept/${conceptId}`);
}

export async function getRiskPredictions(courseId: string) {
    return api.get<{ riskAssessments: RiskAssessment[] }>("/risk/predict", { courseId });
}

export async function getRiskDetails(userId: string) {
    return api.get<RiskDetail>(`/risk/details/${userId}`);
}

// ── Peer Matching ─────────────────────────────────────────────────────────────

export async function matchStudyGroups(courseId: string) {
    return api.post<{ groups: StudyGroup[] }>("/groups/match", { courseId });
}

export async function getStudyGroups(courseId: string) {
    return api.get<{ groups: StudyGroup[] }>(`/groups/${courseId}`);
}

// ── Talent Detection ─────────────────────────────────────────────────────────

export async function detectTalent(courseId: string) {
    return api.get<{ talents: TalentSpotResult[] }>("/talent/detect", { courseId });
}

export async function getTalent(courseId: string) {
    return api.get<{ talents: TalentSpotResult[] }>("/talent", { courseId });
}

// ── Gamification ─────────────────────────────────────────────────────────────

export async function getGamificationProfile(userId: string) {
    return api.get<GamificationProfile>("/gamification/profile", { userId });
}

export async function claimBadge(userId: string, badgeType: string) {
    return api.post<{ badge: Badge }>(`/gamification/claim-badge?userId=${userId}`, { type: badgeType });
}

// ── Accessibility ────────────────────────────────────────────────────────────

export async function translateContent(content: string, targetLang: "ur" | "ar") {
    return api.post<{ translatedContent: string }>("/i18n/translate", { content, targetLang });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function getAdminMetrics() {
    return api.get<AdminMetricsResponse>("/admin/metrics");
}

export async function generateOutcomeNarrative() {
    return api.post<{ narrative: string }>("/admin/outcome-narrative");
}

// ── Profile ──────────────────────────────────────────────────────────────────

export async function getUserProfile(userId: string) {
    return api.get<UserProfile>(`/profile/${userId}`);
}

export async function updateUserProfile(
    userId: string,
    data: Partial<Pick<UserProfile, "background" | "goals" | "preferredLanguage" | "learningStyle" | "onboarded">>,
) {
    return api.put<UserProfile>(`/profile/${userId}`, data);
}

// ── Podcast ────────────────────────────────────────────────────────────────────

export const VALID_VOICES = [
    "Zephyr", "Achernar", "Puck", "Alnilam", "Charon", "Schedar", "Kore", "Gacrux",
    "Fenrir", "Pulcherrima", "Leda", "Achird", "Orus", "Zubenelgenubi", "Aoede",
    "Vindemiatrix", "Callirrhoe", "Sadachbia", "Autonoe", "Sadaltager", "Enceladus",
    "Sulafat", "Iapetus", "Despina", "Umbriel", "Erinome", "Algieba", "Algenib",
    "Rasalgethi", "Laomedeia",
] as const;

export type PodcastVoice = (typeof VALID_VOICES)[number];

export interface PodcastGenerateRequest {
    topic: string;
    user_id?: string | null;
    course_id?: string | null;
    lesson_id?: string | null;
    duration_minutes?: number;
    voice_host_a?: PodcastVoice;
    voice_host_b?: PodcastVoice;
    language?: string;
}

export interface PodcastGenerateResponse {
    id: string;
    topic: string;
    transcript: string;
    duration_seconds: number;
    voice_host_a: string;
    voice_host_b: string;
    language: string;
    created_at: string;
    audio_base64: string;
}

export interface PodcastListItem {
    id: string;
    topic: string;
    duration_seconds: number;
    voice_host_a: string;
    voice_host_b: string;
    language: string;
    created_at: string;
}

export interface PodcastDetailResponse {
    id: string;
    topic: string;
    transcript: string;
    duration_seconds: number;
    voice_host_a: string;
    voice_host_b: string;
    language: string;
    created_at: string;
}

export function getPodcastDownloadUrl(podcastId: string): string {
    return `${API_BASE}/podcast/${podcastId}/download`;
}

export async function generatePodcast(data: PodcastGenerateRequest) {
    return api.post<PodcastGenerateResponse>("/podcast/generate", data);
}

export async function getPodcasts() {
    return api.get<{ podcasts: PodcastListItem[] }>("/podcast");
}

export async function getPodcastDetail(podcastId: string) {
    return api.get<PodcastDetailResponse>(`/podcast/${podcastId}`);
}
