# Podcast Generation — Frontend Integration Guide

## Overview

Students can generate two-host educational audio podcasts from course content using Gemini TTS. Podcasts are in **WAV format** (PCM 16-bit, 24kHz, mono), up to **5 minutes** long. Generated podcasts are stored server-side and can be replayed/downloaded later.

### Key facts
- **Backend path**: `app/routes/podcast.py`, `app/services/podcast.py`
- **Base URL**: `POST /api/podcast/generate`
- **Audio format**: WAV (`.wav`)
- **Max duration**: 5 minutes (clamped server-side)
- **Voices**: 30 prebuilt Gemini voices
- **Storage**: Postgres BYTEA — podcasts persist automatically
- **Auth**: None currently (all endpoints public)

---

## Page: Podcast Generation Form

### UI elements needed
| Element | Description |
|---|---|
| Topic input | Text area, required, free-text subject |
| Course/lesson picker | Optional dropdowns; when selected, the podcast is grounded in real lesson content |
| Duration slider | 1–5 minutes, default 3 |
| Voice picker (Host A) | Dropdown of 30 voices, default `Kore` |
| Voice picker (Host B) | Dropdown of 30 voices, default `Puck` |
| Language input | Text, default `English` |
| Generate button | Triggers the API call |
| Loading state | Spinner/progress bar (generation takes 15–90 s) |
| Audio player | Plays returned WAV |
| Transcript viewer | Scrollable container with Host A / Host B labels |
| Error state | Fallback UI on failure |

### Wireframe idea

```
┌─────────────────────────────────────────────┐
│  Generate Podcast                           │
│                                             │
│  Topic:    [What is Quantum Computing?    ]  │
│  Course:   [Introduction to CS  ▼       ]   │
│  Lesson:   [Qubits vs Bits  ▼           ]   │
│                                             │
│  Duration: ●━━━━━━━━━━○───  3 min          │
│             1    2   3   4   5              │
│                                             │
│  Host A Voice: [Kore (Firm)  ▼          ]   │
│  Host B Voice: [Puck (Upbeat)  ▼        ]   │
│  Language:     [English                   ]  │
│                                             │
│  [✨ Generate Podcast]    ⏳ 0:45 remaining │
│                                             │
│  ┌─────────────────────────────────────┐    │
│  │ ▶ 00:00 / 03:12      [⬇ Download]  │    │
│  └─────────────────────────────────────┘    │
│                                             │
│  Transcript:                                │
│  ┌─────────────────────────────────────┐    │
│  │ Host A: Welcome to the show! Today  │    │
│  │ we're exploring quantum computing…  │    │
│  │                                     │    │
│  │ Host B: Great topic! Let's start    │    │
│  │ with the basics…                    │    │
│  └─────────────────────────────────────┘    │
└─────────────────────────────────────────────┘
```

---

## Endpoints

### 1. Generate Podcast

```
POST /api/podcast/generate
Content-Type: application/json
```

**Request:**
```json
{
  "topic": "Quantum Computing Basics",
  "user_id": null,
  "course_id": null,
  "lesson_id": null,
  "duration_minutes": 3,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English"
}
```

**Response `200` — success:**
```json
{
  "id": "b3f1a2c4-...",
  "topic": "Quantum Computing Basics",
  "transcript": "Host A: Welcome to the show!...",
  "duration_seconds": 192,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "2026-05-13T10:30:00Z",
  "audio_base64": "UklGRiRg...AA=="
}
```

**Response `422` — validation error:**
```json
{
  "detail": [
    {
      "loc": ["body", "duration_minutes"],
      "msg": "Input should be less than or equal to 5",
      "type": "less_than_equal"
    }
  ]
}
```

**Response `500` — generation failure:**
```json
{
  "detail": "Failed to generate podcast: <reason>"
}
```

**Frontend playback (immediate):**
```js
const audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
audio.play();
```

**Notes:**
- `course_id` and `lesson_id` are optional. When provided, the podcast script is grounded in real DB lesson content.
- `duration_minutes` is clamped server-side to 1–5.
- `voice_host_a` / `voice_host_b` are validated server-side against 30 allowed voices.
- Generation time varies: ~15 s for 1 min, ~90 s for 5 min.
- The `audio_base64` field is a **base64-encoded WAV file**. Decode it client-side for playback.

---

### 2. List Podcasts

```
GET /api/podcast/?user_id=optional-user-id
```

**Response `200`:**
```json
{
  "podcasts": [
    {
      "id": "b3f1a2c4-...",
      "topic": "Quantum Computing Basics",
      "duration_seconds": 192,
      "voice_host_a": "Kore",
      "voice_host_b": "Puck",
      "language": "English",
      "created_at": "2026-05-13T10:30:00Z"
    }
  ]
}
```

**Notes:**
- No auth — `user_id` query param is accepted but not enforced.
- Use this endpoint for the "My Podcasts" history page.

---

### 3. Get Podcast Details

```
GET /api/podcast/{podcast_id}
```

**Response `200`:**
```json
{
  "id": "b3f1a2c4-...",
  "topic": "Quantum Computing Basics",
  "transcript": "Host A: Welcome to the show!...",
  "duration_seconds": 192,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "2026-05-13T10:30:00Z"
}
```

**Response `404`:**
```json
{
  "detail": "Podcast not found"
}
```

**Notes:**
- No `audio_base64` in this response — use this for the podcast detail page (show metadata + transcript only).
- For audio, use the download endpoint.

---

### 4. Download Podcast Audio

```
GET /api/podcast/{podcast_id}/download
```

**Response:** Raw `audio/wav` binary stream.

- `Content-Type: audio/wav`
- `Content-Disposition: attachment; filename="podcast-<uuid>.wav"`

**Frontend usage:**
```js
// Download trigger
const a = document.createElement('a');
a.href = `/api/podcast/${id}/download`;
a.download = `podcast-${id}.wav`;
a.click();

// Or play inline
const audio = new Audio(`/api/podcast/${id}/download`);
audio.play();
```

---

## Voice Reference

30 prebuilt Gemini voices. Mix and match for Host A / Host B.

| Voice | Character | Suggested for |
|---|---|---|
| `Kore` | Firm | Host A (authoritative) |
| `Puck` | Upbeat | Host B (conversational) |
| `Zephyr` | Bright | Energetic host |
| `Aoede` | Breezy | Casual explanations |
| `Charon` | Informative | Factual content |
| `Fenrir` | Excitable | Enthusiastic host |
| `Leda` | Youthful | Beginner-friendly |
| `Orus` | Firm | Authoritative |

All 30 voices: `Zephyr`, `Achernar`, `Puck`, `Alnilam`, `Charon`, `Schedar`, `Kore`, `Gacrux`, `Fenrir`, `Pulcherrima`, `Leda`, `Achird`, `Orus`, `Zubenelgenubi`, `Aoede`, `Vindemiatrix`, `Callirrhoe`, `Sadachbia`, `Autonoe`, `Sadaltager`, `Enceladus`, `Sulafat`, `Iapetus`, `Despina`, `Umbriel`, `Erinome`, `Algieba`, `Algenib`, `Rasalgethi`, `Laomedeia`

---

## UI Component Specifications

### Generate Podcast Form
```
POST /api/podcast/generate
Timing: 15–90 seconds
Visibility: Requires backend to be running
Error: 422 (validation), 500 (generation failure)
```

**Loading state:**
- Show a progress bar or spinner with estimated time remaining
- Disable the generate button during generation
- Do NOT allow the user to navigate away (or warn them)

**Success state:**
- Show audio player with the returned WAV
- Show transcript with highlighted speaker labels
- The podcast is automatically saved — no additional "save" action needed
- Optionally show a "View in My Podcasts" link

**Error state:**
- Show error message (e.g., "Generation failed. Please try again.")
- Re-enable the generate button
- Do NOT clear the form

### My Podcasts Page
```
GET /api/podcast/
```

- List of podcast cards with: topic, duration, voices, date
- Click → navigate to podcast detail page (GET /api/podcast/{id})
- Delete functionality: **not supported yet** — omit the delete button

### Podcast Detail Page
```
GET /api/podcast/{id}
GET /api/podcast/{id}/download
```

**Show:**
- Topic, duration, creation date
- Host A / Host B voice names
- Full transcript (with speaker labels)
- Audio player using `/download` endpoint

**Don't show:**
- Audio base64 (not returned by this endpoint)
- Delete button (not supported yet)

---

## Full Integration Walkthrough

### Step 1: Generate the podcast

```ts
// TypeScript types
interface PodcastGenerateRequest {
  topic: string;
  user_id?: string | null;
  course_id?: string | null;
  lesson_id?: string | null;
  duration_minutes?: number;  // 1-5, default 3
  voice_host_a?: string;      // default "Kore"
  voice_host_b?: string;      // default "Puck"
  language?: string;          // default "English"
}

interface PodcastGenerateResponse {
  id: string;
  topic: string;
  transcript: string;
  duration_seconds: number;
  voice_host_a: string;
  voice_host_b: string;
  language: string;
  created_at: string;  // ISO-8601
  audio_base64: string;  // base64-encoded WAV
}
```

```ts
const response = await fetch('/api/podcast/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    topic: 'Quantum Computing Basics',
    duration_minutes: 3,
    voice_host_a: 'Kore',
    voice_host_b: 'Puck',
  }),
});

if (!response.ok) {
  const error = await response.json();
  // handle error
  return;
}

const data: PodcastGenerateResponse = await response.json();

// Play immediately
const audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
audio.play();

// Show transcript
console.log(data.transcript);
```

### Step 2: Navigate to history

```ts
interface PodcastListItem {
  id: string;
  topic: string;
  duration_seconds: number;
  voice_host_a: string;
  voice_host_b: string;
  language: string;
  created_at: string;
}
```

```ts
const res = await fetch('/api/podcast/');
const { podcasts } = await res.json();
// podcasts: PodcastListItem[]
```

### Step 3: View detail

```ts
interface PodcastDetailResponse {
  id: string;
  topic: string;
  transcript: string;
  duration_seconds: number;
  voice_host_a: string;
  voice_host_b: string;
  language: string;
  created_at: string;
}
```

```ts
const res = await fetch(`/api/podcast/${id}`);
const detail: PodcastDetailResponse = await res.json();

// Show transcript
const transcriptHtml = detail.transcript
  .split('\n')
  .map(line => {
    if (line.startsWith('Host A:'))
      return `<div class="host-a">${line}</div>`;
    if (line.startsWith('Host B:'))
      return `<div class="host-b">${line}</div>`;
    return `<div>${line}</div>`;
  })
  .join('');

// For audio, use the download endpoint:
// <audio src="/api/podcast/${id}/download" controls />
```

---

## Edge Cases & Gotchas

| Issue | What happens | Frontend handling |
|---|---|---|
| Topic is empty | 422 validation error | Block submission if topic is empty |
| Duration > 5 | Server clamps to 5 | Clamp slider to 1–5 |
| Invalid voice name | 422 with list of valid voices | Validate against voice list client-side |
| Generation takes too long | 90+ s for 5 min podcasts | Show progress bar, allow cancel by navigating away (no abort endpoint yet) |
| No lesson content for course_id | Falls back to topic-only generation | Inform user if course has no content |
| Gemini API rate limit hit | 500 — "generation failed" | Retry button with backoff messaging |
| WAV is very large (5 min ≈ 14 MB) | Base64 adds ~33%, so response ~19 MB | Show download size; consider streaming via `/download` for large files |
| Podcast not found | 404 on detail/download | Redirect to "My Podcasts" list |

---

## Database Schema (for reference)

```sql
CREATE TABLE IF NOT EXISTS podcast (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id         TEXT NOT NULL DEFAULT '',
    course_id       TEXT,
    lesson_id       TEXT,
    topic           TEXT NOT NULL,
    transcript      TEXT NOT NULL DEFAULT '',
    audio_data      BYTEA NOT NULL,       -- WAV binary
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    voice_host_a    TEXT NOT NULL DEFAULT 'Kore',
    voice_host_b    TEXT NOT NULL DEFAULT 'Puck',
    language        TEXT NOT NULL DEFAULT 'English',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## Sequence Diagram

```
Frontend                        Backend                         Gemini API
   |                               |                                |
   |  POST /api/podcast/generate   |                                |
   |  { topic, duration, voices }  |                                |
   |------------------------------>|                                |
   |                               |  (fetch lesson chunks if IDs)  |
   |                               |  (query lesson_chunk table)    |
   |                               |                                |
   |                               |  generate_content(text)        |
   |                               |  (writer generates transcript) |
   |                               |------------------------------->|
   |                               |  transcript (text)             |
   |                               |<-------------------------------|
   |                               |                                |
   |                               |  generate_content(transcript,  |
   |                               |   AUDIO modality, voices)      |
   |                               |------------------------------->|
   |                               |  PCM audio data (chunked)      |
   |                               |<-------------------------------|
   |                               |                                |
   |                               |  (wrap PCM in WAV;            |
   |                               |   INSERT into podcast table)   |
   |                               |                                |
   |  { id, transcript,            |                                |
   |    audio_base64, ... }        |                                |
   |<------------------------------|                                |
   |                               |                                |
   |  ▶ Play audio from base64     |                                |
```

---

## Files on Backend

| File | Purpose |
|---|---|
| `app/routes/podcast.py` | 4 FastAPI endpoints |
| `app/services/podcast.py` | Transcript generation, audio generation, WAV wrapping, DB operations |
| `app/models/schemas.py` | Pydantic request/response models + `VALID_VOICES` list |
| `app/prompts/system_prompts.py` | `PODCAST_PROMPT` — instructs Gemini to write a two-host educational script |
| `app/core/database.py` | Auto-creates `podcast` table on app startup |
