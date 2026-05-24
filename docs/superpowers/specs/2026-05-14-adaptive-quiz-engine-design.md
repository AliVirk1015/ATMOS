# Adaptive Quiz Engine with Difficulty Progression

Date: 2026-05-14
Status: Draft

## Summary

Implement an adaptive quiz engine that uses rolling, per-module + per-topic mastery to generate the next quiz. Each attempt targets weaker topics at easier difficulty while still challenging strong topics at higher difficulty. Topic mastery is persisted in a new `TopicMastery` table and updated on every quiz submission via an exponential moving average (EMA).

## Goals

- Generate adaptive quizzes using rolling topic mastery across attempts.
- Store per-user, per-module topic mastery for reuse in future attempts.
- Introduce topic and difficulty metadata to each quiz question.
- Keep current quiz flow intact when `userId` is not provided (fallback behavior).

## Non-goals

- Course-level mastery aggregation or cross-module adaptation.
- Learning path reordering or instructor analytics UI.
- Replacing the existing quiz UI or assessment storage model.

## Data Model

Add a new Prisma model to `frontend/prisma/schema.prisma`:

- `TopicMastery`
  - `id` (String, cuid)
  - `userId` (String)
  - `moduleId` (String)
  - `topic` (String)
  - `attemptsCount` (Int, default 0)
  - `correctCount` (Int, default 0)
  - `totalCount` (Int, default 0)
  - `masteryScore` (Float, default 0)
  - `lastAssessedAt` (DateTime, default now)
  - `createdAt` (DateTime, default now)
  - `updatedAt` (DateTime, updatedAt)
  - Unique index on (`userId`, `moduleId`, `topic`)

## Assessment Question Shape

Extend `QuizQuestion` to include:

- `topic` (string)
- `difficulty` ("easy" | "medium" | "hard")

These fields are stored in `Assessment.questions` (JSON) and are required for mastery updates.

## Mastery Algorithm

- Compute per-topic accuracy for the current attempt.
- Update mastery using EMA:

```
newMastery = 0.7 * previousMastery + 0.3 * attemptAccuracy
```

- First attempt uses `attemptAccuracy` as `masteryScore`.
- Track `attemptsCount`, `correctCount`, `totalCount` for analytics and stability.

### Difficulty Mapping

- mastery < 0.4 → easy
- 0.4 ≤ mastery ≤ 0.7 → medium
- mastery > 0.7 → hard

### Topic Mix

- 60% weak topics, 30% medium topics, 10% strong topics.
- Rebalance if there are insufficient topics in any tier.

### Cold Start

- If no mastery exists for the module, infer 3–6 topics from lesson content.
- Default difficulty to medium until mastery data is available.

## Architecture & Data Flow

### Backend services

- `app/services/adaptive_quiz.py` (new)
  - Build topic tiers and difficulty weights based on TopicMastery.
  - Assemble prompt parameters for LLM generation.
- `app/services/topic_mastery.py` (new)
  - Upsert TopicMastery rows and apply EMA updates.

### Endpoints

- `POST /content/generate-quiz?moduleId=...&userId=...`
  - If `userId` present: adaptive quiz generation.
  - If missing: fallback to existing non-adaptive prompt.
- `POST /assessments/submit`
  - Persist Assessment as today, then update TopicMastery.

### Generation Flow

1. Frontend requests quiz with `moduleId` and `userId`.
2. Backend fetches module content + TopicMastery for that user/module.
3. Adaptive service computes target topics and difficulty mix.
4. LLM prompt includes topic tiers and required question metadata.
5. Response validated for `topic` and `difficulty` fields.

### Submission Flow

1. Frontend posts assessment with questions + responses.
2. Backend stores assessment.
3. TopicMastery is updated using EMA.

## Prompt Shape

Extend `QUIZ_PROMPT` to include:

- Weak topics (easy): [t1, t2]
- Medium topics (medium): [t3]
- Strong topics (hard): [t4]

Instruct the model to tag each question with `topic` and `difficulty` from the allowed lists.

## Validation & Error Handling

- Reject any generated question missing `topic`/`difficulty` or invalid difficulty values.
- If adaptive generation fails or returns invalid JSON, fallback to non-adaptive generation.
- If module has no lesson content, keep current 400 error response.

## Testing

1. Unit: TopicMastery EMA update logic.
2. Unit: topic tiering and difficulty mapping.
3. API: generate-quiz returns topic/difficulty fields when `userId` provided.
4. API: assessment submission updates TopicMastery rows.

## Open Questions

- None.
