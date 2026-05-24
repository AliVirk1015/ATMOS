from datetime import datetime
from enum import StrEnum
from pydantic import BaseModel


class CourseTypeEnum(StrEnum):
    BOOTCAMP = "BOOTCAMP"
    RECORDED_COURSE = "RECORDED_COURSE"
    SELF_PACED = "SELF_PACED"


class CourseStatusEnum(StrEnum):
    DRAFT = "DRAFT"
    PUBLISHED = "PUBLISHED"
    ARCHIVED = "ARCHIVED"


class EnrollmentStatusEnum(StrEnum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    DROPPED = "DROPPED"
    PAUSED = "PAUSED"


class ContentTypeEnum(StrEnum):
    VIDEO = "VIDEO"
    TEXT = "TEXT"
    INTERACTIVE = "INTERACTIVE"
    QUIZ = "QUIZ"


class QueryRequest(BaseModel):
    query: str
    context: str | None = None


class QueryResponse(BaseModel):
    answer: str


class UploadResponse(BaseModel):
    filename: str | None
    status: str


class InstructorBrief(BaseModel):
    id: str
    name: str


class CourseResponse(BaseModel):
    id: str
    title: str
    slug: str
    description: str
    type: CourseTypeEnum
    status: CourseStatusEnum
    price: float
    duration: str | None = None
    language: str
    thumbnailUrl: str | None = None
    tags: list[str]
    instructor: InstructorBrief | None = None
    moduleCount: int = 0
    enrollmentStatus: EnrollmentStatusEnum | None = None
    createdAt: datetime


class CourseListResponse(BaseModel):
    courses: list[CourseResponse]
    total: int


class ModuleResponse(BaseModel):
    id: str
    courseId: str
    title: str
    description: str | None = None
    order: int
    estimatedMinutes: int
    lessonCount: int = 0
    createdAt: datetime


class ModuleWithAdaptiveResponse(ModuleResponse):
    adaptiveOrder: int | None = None
    isAdapted: bool = False


class ModuleListResponse(BaseModel):
    courseId: str
    modules: list[ModuleWithAdaptiveResponse]
    isAdaptiveOrder: bool = False


class LessonResponse(BaseModel):
    id: str
    moduleId: str
    title: str
    contentType: ContentTypeEnum
    contentUrl: str | None = None
    duration: int
    order: int
    progressStatus: str | None = None


class LessonListResponse(BaseModel):
    courseId: str
    moduleId: str
    lessons: list[LessonResponse]


class LastExchange(BaseModel):
    userMessage: str
    assistantResponse: str


class TutorRequest(BaseModel):
    userId: str | None = None
    courseId: str | None = None
    lessonId: str | None = None
    message: str
    lastExchange: LastExchange | None = None


class SourceRef(BaseModel):
    lessonTitle: str
    moduleTitle: str
    content: str
    distance: float


class TutorResponse(BaseModel):
    response: str
    sources: list[SourceRef]


class TutorMemorySection(BaseModel):
    soul: str
    personality: str
    progress: str
    context: str


class TutorMemoryResponse(BaseModel):
    soul: str
    personality: str
    progress: str
    context: str


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    correctIndex: int
    explanation: str
    topic: str
    difficulty: str


class QuizGenerationResponse(BaseModel):
    questions: list[QuizQuestion]


class Flashcard(BaseModel):
    front: str
    back: str


class FlashcardGenerationResponse(BaseModel):
    flashcards: list[Flashcard]


class Exercise(BaseModel):
    problem: str
    solution: str


class ExerciseGenerationResponse(BaseModel):
    exercises: list[Exercise]


class InsightGenerateRequest(BaseModel):
    courseId: str
    instructorId: str


class InsightGenerateResponse(BaseModel):
    insights: list["InstructorInsightItem"]


class InstructorInsightItem(BaseModel):
    id: str
    instructorId: str
    courseId: str
    insight: str
    category: str
    severity: str
    isRead: bool
    createdAt: datetime


class StudentSummary(BaseModel):
    userId: str
    name: str
    email: str
    progressPercent: float
    riskLevel: str | None
    lastActiveAt: datetime | None
    currentModule: str | None


class InstructorAnalyticsResponse(BaseModel):
    courseId: str
    totalStudents: int
    avgProgress: float
    completionRate: float
    atRiskCount: int
    students: list[StudentSummary]
    insights: list[InstructorInsightItem]


class GroupMatchRequest(BaseModel):
    courseId: str


class MatchReasonResponse(BaseModel):
    strategy: str
    complementarySkills: list[str]
    description: str


class StudyGroupResponse(BaseModel):
    id: str
    courseId: str
    name: str
    studentIds: list[str]
    matchReason: MatchReasonResponse | None
    createdAt: datetime


class GroupMatchResponse(BaseModel):
    groups: list[StudyGroupResponse]


class GroupListResponse(BaseModel):
    groups: list[StudyGroupResponse]


class TranslateRequest(BaseModel):
    content: str
    targetLang: str


class TranslateResponse(BaseModel):
    translatedContent: str


class PlatformMetricResponse(BaseModel):
    id: str
    metric: str
    value: float
    period: str
    recordedAt: datetime | None


class AdminMetricsResponse(BaseModel):
    metrics: list[PlatformMetricResponse]


class OutcomeNarrativeResponse(BaseModel):
    narrative: str


# ─── Risk ────────────────────────────────────────────────────────────────────

class RiskFactor(BaseModel):
    name: str
    value: float
    weight: float
    description: str


class UserBrief(BaseModel):
    id: str
    name: str
    email: str


class RiskAssessmentResponse(BaseModel):
    id: str
    userId: str
    riskLevel: str
    confidence: float
    factors: list[RiskFactor]
    methodology: str
    recommendation: str | None
    assessedAt: datetime
    user: UserBrief | None = None


class RiskPredictResponse(BaseModel):
    riskAssessments: list[RiskAssessmentResponse]


class RiskDetailResponse(RiskAssessmentResponse):
    classAverage: dict[str, float]
    history: list[RiskAssessmentResponse]


# ─── Talent Detection ─────────────────────────────────────────────────────────

class TalentFactor(BaseModel):
    name: str
    value: float
    weight: float
    description: str


class TalentSpotResult(BaseModel):
    userId: str
    name: str
    email: str
    talentLevel: str
    compositeScore: float
    confidence: float
    factors: list[TalentFactor]
    recommendation: str


class TalentDetectionResponse(BaseModel):
    talents: list[TalentSpotResult]


# ─── Gamification ────────────────────────────────────────────────────────────

class BadgeResponse(BaseModel):
    id: str
    userId: str
    type: str
    name: str
    description: str | None
    icon: str | None
    xpReward: int
    earnedAt: datetime


class GamificationProfileResponse(BaseModel):
    xp: int
    level: int
    nextLevelXp: int
    badges: list[BadgeResponse]
    streakDays: int
    lastActiveAt: datetime | None


class ClaimBadgeRequest(BaseModel):
    type: str


class ClaimBadgeResponse(BaseModel):
    badge: BadgeResponse


# ─── Podcast ─────────────────────────────────────────────────────────────────

VALID_VOICES = [
    "Zephyr", "Achernar", "Puck", "Alnilam", "Charon", "Schedar",
    "Kore", "Gacrux", "Fenrir", "Pulcherrima", "Leda", "Achird",
    "Orus", "Zubenelgenubi", "Aoede", "Vindemiatrix", "Callirrhoe", "Sadachbia",
    "Autonoe", "Sadaltager", "Enceladus", "Sulafat", "Iapetus", "Despina",
    "Umbriel", "Erinome", "Algieba", "Algenib", "Rasalgethi", "Laomedeia",
]


class PodcastGenerateRequest(BaseModel):
    topic: str
    user_id: str | None = None
    course_id: str | None = None
    lesson_id: str | None = None
    duration_minutes: int = 3
    voice_host_a: str = "Kore"
    voice_host_b: str = "Puck"
    language: str = "English"


class PodcastGenerateResponse(BaseModel):
    id: str
    topic: str
    transcript: str
    duration_seconds: int
    voice_host_a: str
    voice_host_b: str
    language: str
    created_at: datetime
    audio_base64: str


class PodcastListItem(BaseModel):
    id: str
    topic: str
    duration_seconds: int
    voice_host_a: str
    voice_host_b: str
    language: str
    created_at: datetime


class PodcastListResponse(BaseModel):
    podcasts: list[PodcastListItem]


class PodcastDetailResponse(BaseModel):
    id: str
    topic: str
    transcript: str
    duration_seconds: int
    voice_host_a: str
    voice_host_b: str
    language: str
    created_at: datetime


# ─── Onboarding ───────────────────────────────────────────────────────────────

class OnboardingQuestion(BaseModel):
    question: str
    options: list[str]
    correct_index: int
    topic: str
    difficulty: str
    explanation: str


class OnboardingStartRequest(BaseModel):
    user_id: str
    course_id: str | None = None


class OnboardingStartResponse(BaseModel):
    assessment_id: str
    question: OnboardingQuestion
    question_number: int = 1
    total_questions: int = 8


class OnboardingAnswerRequest(BaseModel):
    assessment_id: str
    user_id: str
    question_index: int
    selected_index: int


class OnboardingAnswerResponse(BaseModel):
    question: OnboardingQuestion | None = None
    correct: bool
    explanation: str
    is_complete: bool
    question_number: int
    total_questions: int
    path_generated: bool = False


# ─── Learning Path ─────────────────────────────────────────────────────────────

class LearningPathGenerateRequest(BaseModel):
    user_id: str
    course_id: str


class LearningPathModule(BaseModel):
    id: str
    title: str
    description: str | None = None
    order: int
    adaptiveOrder: int | None = None
    isAdapted: bool = False
    estimatedMinutes: int
    lessonCount: int = 0


class LearningPathGenerateResponse(BaseModel):
    course_id: str
    modules: list[LearningPathModule]
    module_order: list[str]
    recommendations: dict
    reasoning: str


class ModuleProgress(LearningPathModule):
    completedLessonCount: int = 0
    progressPercent: float = 0.0
    status: str = "NOT_STARTED"


class CourseLearningPath(BaseModel):
    course_id: str
    course_title: str
    course_slug: str
    modules: list[ModuleProgress]
    recommendations: dict
    reasoning: str | None = None
    overallProgress: float = 0.0


class LearningPathGetResponse(BaseModel):
    paths: list[CourseLearningPath]


# ─── Enrollment ───────────────────────────────────────────────────────────────

class EnrollmentRequest(BaseModel):
    user_id: str


class EnrollmentResponse(BaseModel):
    id: str
    user_id: str
    course_id: str
    status: str
    current_module_id: str | None = None
    enrolled_at: datetime
    course_title: str
    path_created: bool = False


# ─── Progress ─────────────────────────────────────────────────────────────────

class ProgressUpdateRequest(BaseModel):
    user_id: str
    lesson_id: str
    status: str
    time_spent_seconds: int | None = None
    score: float | None = None


class BadgeAward(BaseModel):
    id: str
    name: str
    type: str
    description: str | None = None
    icon: str | None = None
    xp_reward: int = 0


class ProgressUpdateResponse(BaseModel):
    progress_id: str
    lesson_id: str
    status: str
    xp: int
    xp_awarded: int = 0
    level: int
    streak_days: int
    badges_awarded: list[BadgeAward] = []


# ─── Dashboard ────────────────────────────────────────────────────────────────

class BadgeInfo(BaseModel):
    id: str
    name: str
    type: str
    description: str | None = None
    icon: str | None = None
    xp_reward: int = 0


class UpcomingLesson(BaseModel):
    lesson_id: str
    lesson_title: str
    module_id: str
    module_title: str
    course_id: str
    course_title: str


class RecommendedAction(BaseModel):
    type: str
    message: str
    priority: int
    link: str | None = None


class CourseProgressSummary(BaseModel):
    course_id: str
    course_title: str
    course_slug: str
    enrollment_status: str
    current_module_id: str | None = None
    current_module_title: str | None = None
    completed_lessons: int = 0
    total_lessons: int = 0
    progress_percent: float = 0.0


class RecentActivity(BaseModel):
    lesson_id: str
    lesson_title: str
    module_title: str
    course_title: str
    status: str
    updated_at: datetime


class DashboardResponse(BaseModel):
    user_id: str
    xp: int
    level: int
    streak_days: int
    onboarded: bool
    badges: list[BadgeInfo]
    active_enrollments: list[CourseProgressSummary]
    upcoming_lessons: list[UpcomingLesson]
    recent_activity: list[RecentActivity]
    recommended_actions: list[RecommendedAction]
