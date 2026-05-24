# Frontend Wiring Guide — Risk, Gamification, Progress APIs

## Overview

Six new backend endpoints were added. The existing `lib/api.ts` has stub functions for most of them, but their signatures **do not match** the actual backend contracts. This doc covers the correct shapes and what to change.

---

## 1. Risk Prediction

### `GET /api/risk/predict?courseId=<uuid>`

Runs heuristic scoring for every active student in the course. Persists a `risk_assessment` row per student.

**Response:**
```ts
interface RiskPredictResponse {
    riskAssessments: RiskAssessment[]
}

interface RiskAssessment {
    id: string
    userId: string
    riskLevel: "LOW" | "MEDIUM" | "HIGH"
    confidence: number        // 0.0–1.0
    factors: RiskFactor[]
    methodology: "HEURISTIC"  // always "HEURISTIC"
    recommendation: string | null
    assessedAt: string        // ISO 8601
    user?: { id: string; name: string; email: string } | null
}

interface RiskFactor {
    name: string
    value: number        // 0.0–1.0 (1.0 = low risk)
    weight: number       // 0.30 / 0.25 / 0.20 / 0.15 / 0.10
    description: string
}
```

Factor names: `login_frequency`, `avg_score`, `time_on_task`, `streak`, `progress_rate`

---

### `GET /api/risk/details/{userId}`

Latest risk assessment for one student + class averages + history.

**Response:**
```ts
interface RiskDetail extends RiskAssessment {
    classAverage: Record<string, number>  // factor name → class avg (0–1)
    history: RiskAssessment[]             // last 5 assessments
}
```

**Existing consumer:** `/instructor/students/[id]/page.tsx` — works already (uses raw `fetch`).

**What to wire:** The instructor dashboard (`/instructor/page.tsx`) should call `GET /risk/predict?courseId=...` alongside analytics to update the `atRiskCount`. Currently the analytics endpoint reads stale `risk_assessment` rows — `/risk/predict` refreshes them all.

#### ⚠️ Fix `lib/api.ts`
```ts
// Current (broken — missing courseId):
export async function getRiskPredictions() {
    return api.get<{ riskAssessments: RiskAssessment[] }>("/risk/predict")
}

// Fix to:
export async function getRiskPredictions(courseId: string) {
    return api.get<{ riskAssessments: RiskAssessment[] }>("/risk/predict", { courseId })
}
```

---

## 2. Gamification

### `GET /api/gamification/profile?userId=<uuid>`

Current XP, computed level, next-level threshold, badges, streak.

**Response:**
```ts
interface GamificationProfile {
    xp: number
    level: number
    nextLevelXp: number
    badges: Badge[]
    streakDays: number
    lastActiveAt: string | null
}
```

**XP → Level mapping (backend):**
| XP Range | Level |
|----------|-------|
| 0+       | 1     |
| 100+     | 2     |
| 300+     | 3     |
| 600+     | 4     |
| 1000+    | 5     |

#### ⚠️ Fix `lib/api.ts`
```ts
// Current (broken — missing userId):
export async function getGamificationProfile() {
    return api.get<GamificationProfile>("/gamification/profile")
}

// Fix to:
export async function getGamificationProfile(userId: string) {
    return api.get<GamificationProfile>("/gamification/profile", { userId })
}
```

**What to wire:** The student dashboard (`/student/page.tsx`) currently reads XP/level/streak from the dashboard endpoint. It should **also** call this endpoint on mount to get `nextLevelXp` (currently hardcoded as a lookup array on line 78).

---

### `POST /api/gamification/claim-badge?userId=<uuid>`

Body:
```json
{ "type": "first_lesson" }
```

**Available badge types:**
| type | name | icon |
|------|------|------|
| `first_lesson` | First Steps | 🎓 |
| `module_master` | Module Master | 📚 |
| `quiz_ace` | Quiz Ace | 🏆 |
| `streak_warrior` | Streak Warrior | 🔥 |
| `fast_learner` | Fast Learner | ⚡ |
| `course_champion` | Course Champion | 🏅 |

All badges have `xpReward: 0` — XP comes from learning actions, not badge claims.

**Response:**
```ts
interface ClaimBadgeResponse {
    badge: Badge
}

interface Badge {
    id: string
    userId: string
    type: string
    name: string
    description: string | null
    icon: string | null
    xpReward: number
    earnedAt: string
}
```

#### ⚠️ Fix `lib/api.ts`
```ts
// Current (broken — missing userId param):
export async function claimBadge(badgeType: string) {
    return api.post<{ badge: Badge }>("/gamification/claim-badge", {
        type: badgeType,
    })
}

// Fix to:
export async function claimBadge(userId: string, badgeType: string) {
    return api.post<{ badge: Badge }>(
        `/gamification/claim-badge?userId=${userId}`,
        { type: badgeType },
    )
}
```

**What to wire:** Add a "Claim Badge" button on the student dashboard's badge list. The `BadgeCard` component already exists — wrap it in a claim flow that calls this API and refetches the gamification profile on success. Two badges are auto-claimed on lesson completion (`first_lesson`, `streak_warrior`), so the remaining 4 need UI-facing claim buttons.

---

## 3. Progress + XP

### `POST /api/progress/`

**The frontend `updateProgress()` sends JSON body, but the backend reads query params.** Must fix one side.

**Backend params (query params, NOT body):**
| Param | Type | Required |
|-------|------|----------|
| `userId` | string | yes |
| `lessonId` | string | yes |
| `status` | string | yes ("NOT_STARTED" / "IN_PROGRESS" / "COMPLETED") |
| `score` | float | no |
| `timeSpentSeconds` | int | no |

**Response:**
```ts
{
    progress: { id: string }
    xpAwarded: { xp: number; level: number; xpAwarded: number; action: string } | null
    badgesEarned: Badge[]
}
```

When `status=COMPLETED`, the backend automatically:
- Awards **+10 XP** for `complete_lesson`
- Awards **+25 XP** extra if `score=100` (perfect quiz)
- Checks and auto-claims `first_lesson` and `streak_warrior` badges

#### ⚠️ Fix `lib/api.ts`

Either **(Option A)** align the frontend with the backend's query-param contract:
```ts
export async function updateProgress(
    userId: string,
    lessonId: string,
    data: { status: string; score?: number; timeSpentSeconds?: number },
) {
    return api.post("/progress", undefined, {
        params: { userId, lessonId, ...data },
    } as any)
}
```

Or **(recommended — Option B)** refactor the backend to accept JSON body instead. If you pick this, change `routes/progress.py` to:
```python
class ProgressUpdateRequest(BaseModel):
    lessonId: str
    status: str
    score: float | None = None
    timeSpentSeconds: int | None = None
    userId: str
```

### `GET /api/progress/?userId=<uuid>`

**Response:**
```ts
{
    progress: Array<{
        id: string
        userId: string
        lessonId: string
        status: string
        score: number | null
        timeSpentSeconds: number
        lesson_title: string
        moduleId: string
    }>
}
```

---

## 4. Summary of Changes Needed in `lib/api.ts`

| Function | Current | Fix |
|----------|---------|-----|
| `getRiskPredictions()` | no params | add `courseId: string` param |
| `getRiskDetails(userId)` | ✅ correct | no change |
| `getGamificationProfile()` | no params | add `userId: string` param |
| `claimBadge(badgeType)` | one param | add `userId: string` prefix param, call with `?userId=` query |
| `updateProgress(lessonId, data)` | body-based | add `userId` param, switch to query params (or refactor backend) |

**Types that are already correct** (no changes needed): `RiskAssessment`, `RiskFactor`, `RiskDetail`, `GamificationProfile`, `Badge`, `RiskLevel`, `RiskMethodology`.

---

## 5. Page Wire-up Checklist

| Page | What to Wire |
|------|-------------|
| `/instructor/page.tsx` | Call `GET /risk/predict?courseId=` when course changes — replace the stale `atRiskCount` from analytics with fresh data. The "View" links already navigate to the detail page which works. |
| `/instructor/students/[id]/page.tsx` | ✅ **Already works** — calls `GET /risk/details/{studentId}` via raw fetch. Optionally: refactor to use typed `getRiskDetails()` from `lib/api.ts`. |
| `/student/page.tsx` | Call `GET /gamification/profile?userId=` to get `nextLevelXp` instead of the hardcoded array on line 78. Add claim-badge UX alongside the badge list. |
| `/student/profile/page.tsx` (if exists) | Show gamification stats using `GET /gamification/profile?userId=` |
| Lesson player page | Call `POST /progress/` when a lesson is completed to trigger XP + badge awards |
