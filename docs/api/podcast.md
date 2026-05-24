# Podcast Generation API

## Overview

Students can generate educational audio podcasts (WAV, up to 5 min) from course content using Gemini TTS. Podcasts are two-host conversational style, stored server-side, and retrievable for replay/download.

**Base URL**: `/api/podcast`

---

## Schemas

### `PodcastGenerateRequest`

```json
{
  "topic": "string (required)",
  "course_id": "string | null",
  "lesson_id": "string | null",
  "duration_minutes": "int (1-5, default: 3)",
  "voice_host_a": "string (default: 'Kore')",
  "voice_host_b": "string (default: 'Puck')",
  "language": "string (default: 'English')"
}
```

**Field details**:
| Field | Required | Default | Constraints |
|---|---|---|---|
| `topic` | **Yes** | — | Free-text subject for the podcast |
| `course_id` | No | `null` | When provided, podcast script is grounded in real DB lesson content from this course |
| `lesson_id` | No | `null` | Further scoped to a single lesson (requires `course_id`) |
| `duration_minutes` | No | `3` | 1 ≤ value ≤ 5; server clamps out-of-range values |
| `voice_host_a` | No | `Kore` | Must be one of the 30 Gemini voice names (see [Voice Reference](#voice-reference)) |
| `voice_host_b` | No | `Puck` | Must be one of the 30 Gemini voice names |
| `language` | No | `English` | Output language for the podcast script |

---

### `PodcastGenerateResponse`

**Status 200** — Generation successful

```json
{
  "id": "uuid-string",
  "topic": "string",
  "transcript": "string (full multi-speaker script)",
  "duration_seconds": 180,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "ISO-8601 datetime",
  "audio_base64": "base64-encoded WAV bytes"
}
```

The `audio_base64` field contains the raw WAV file as a base64 string. Frontend can decode and play via:

```js
const audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
```

### Error Response (all endpoints)

**Status 422** — Validation error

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

**Status 500** — Generation failure

```json
{
  "detail": "Failed to generate podcast: <reason>"
}
```

---

### `PodcastListItem`

Used in the list endpoint response array.

```json
{
  "id": "uuid-string",
  "topic": "string",
  "duration_seconds": 180,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "ISO-8601 datetime"
}
```

### `PodcastListResponse`

```json
{
  "podcasts": [ PodcastListItem, ... ]
}
```

---

### `PodcastDetailResponse`

Same as `PodcastGenerateResponse` **minus `audio_base64`**, plus `transcript`.

```json
{
  "id": "uuid-string",
  "topic": "string",
  "transcript": "string",
  "duration_seconds": 180,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "ISO-8601 datetime"
}
```

---

## Endpoints

### 1. Generate a Podcast

Creates a new podcast: generates a transcript via Gemini and converts it to multi-speaker audio.

```
POST /api/podcast/generate
```

**Request body**: `PodcastGenerateRequest` (JSON)

**Response**: `PodcastGenerateResponse` (JSON with base64-encoded WAV)

**Duration**: ~15–90 seconds depending on `duration_minutes`.

**Example**:

```bash
curl -X POST http://localhost:8000/api/podcast/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Quantum Computing Basics",
    "duration_minutes": 2,
    "voice_host_a": "Kore",
    "voice_host_b": "Puck",
    "language": "English"
  }'
```

```json
{
  "id": "b3f1a2c4-...",
  "topic": "Quantum Computing Basics",
  "transcript": "Host A: Welcome to the show! Today we're diving into quantum computing...",
  "duration_seconds": 118,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "2026-05-13T10:30:00Z",
  "audio_base64": "UklGRiRg...AA=="
}
```

---

### 2. List User Podcasts

Returns metadata for all podcasts (no audio, no transcript). Podcasts are currently not user-scoped (no auth), so returns all podcasts.

```
GET /api/podcast/?user_id=optional-user-id
```

**Query params**:
| Param | Required | Description |
|---|---|---|
| `user_id` | No | Filter by user ID (when auth is added later) |

**Response**: `PodcastListResponse`

```json
{
  "podcasts": [
    {
      "id": "b3f1a2c4-...",
      "topic": "Quantum Computing Basics",
      "duration_seconds": 118,
      "voice_host_a": "Kore",
      "voice_host_b": "Puck",
      "language": "English",
      "created_at": "2026-05-13T10:30:00Z"
    }
  ]
}
```

---

### 3. Get Podcast Details

Returns podcast metadata + transcript (no audio).

```
GET /api/podcast/{podcast_id}
```

**Response**: `PodcastDetailResponse`

```json
{
  "id": "b3f1a2c4-...",
  "topic": "Quantum Computing Basics",
  "transcript": "Host A: Welcome to the show!...",
  "duration_seconds": 118,
  "voice_host_a": "Kore",
  "voice_host_b": "Puck",
  "language": "English",
  "created_at": "2026-05-13T10:30:00Z"
}
```

**Error**: `404` if podcast not found.

---

### 4. Download Podcast Audio

Streams the WAV file directly for download or playback.

```
GET /api/podcast/{podcast_id}/download
```

**Response**: `audio/wav` binary stream.

- `Content-Type: audio/wav`
- `Content-Disposition: attachment; filename="podcast-{podcast_id}.wav"`
- Body is raw WAV bytes

**Error**: `404` if podcast not found.

**Frontend usage**:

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

Available Gemini TTS voices (30 total):

| Voice | Character | Voice | Character |
|---|---|---|---|
| `Zephyr` | Bright | `Achernar` | Soft |
| `Puck` | Upbeat | `Alnilam` | Firm |
| `Charon` | Informative | `Schedar` | Even |
| `Kore` | Firm | `Gacrux` | Mature |
| `Fenrir` | Excitable | `Pulcherrima` | Forward |
| `Leda` | Youthful | `Achird` | Friendly |
| `Orus` | Firm | `Zubenelgenubi` | Casual |
| `Aoede` | Breezy | `Vindemiatrix` | Gentle |
| `Callirrhoe` | Easy-going | `Sadachbia` | Lively |
| `Autonoe` | Bright | `Sadaltager` | Knowledgeable |
| `Enceladus` | Breathy | `Sulafat` | Warm |
| `Iapetus` | Clear | `Despina` | Smooth |
| `Umbriel` | Easy-going | `Erinome` | Clear |
| `Algieba` | Smooth | `Algenib` | Gravelly |
| `Rasalgethi` | Informative | `Laomedeia` | Upbeat |

---

## Frontend Integration Guide

### Playback flow (recommended)

1. **Call `POST /api/podcast/generate`** with topic/duration.
2. **Show a loading spinner** while waiting (up to ~90s for 5 min).
3. **On success**, use `audio_base64` to play immediately:
   ```js
   const audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
   audio.play();
   ```
4. **Show transcript** (`data.transcript`) in a scrollable container with speaker labels highlighted.
5. **Save button** — the podcast is already saved automatically; reload podcast list via `GET /api/podcast/`.

### Podcast history page

1. **`GET /api/podcast/`** — fetch list of past podcasts.
2. Display as a list with topic, date, duration.
3. Click to navigate to detail page.
4. **Detail page**: `GET /api/podcast/{id}` for transcript + metadata, plus a play button that hits `download`.

---

## Sequence Diagram

```
Frontend                          Backend                         Gemini API
   |                                 |                                |
   |  POST /api/podcast/generate     |                                |
   |  { topic, duration, voices }    |                                |
   |-------------------------------->|                                |
   |                                 |  (fetch lesson chunks if IDs)  |
   |                                 |  (query lesson_chunk table)    |
   |                                 |                                |
   |                                 |  generate_content(text)        |
   |                                 |  (generate transcript)         |
   |                                 |------------------------------->|
   |                                 |  transcript                    |
   |                                 |<-------------------------------|
   |                                 |                                |
   |                                 |  generate_content(transcript,  |
   |                                 |   AUDIO modality, voices)      |
   |                                 |------------------------------->|
   |                                 |  PCM audio data                |
   |                                 |<-------------------------------|
   |                                 |                                |
   |                                 |  (wrap PCM in WAV)             |
   |                                 |  (INSERT into podcast table)   |
   |                                 |                                |
   |  { id, transcript,              |                                |
   |    audio_base64, ... }          |                                |
   |<--------------------------------|                                |
```

---

## Notes

- **No authentication** currently — all endpoints are public (consistent with rest of the backend). `user_id` param is accepted but not enforced.
- **WAV size**: ~4.7 MB per minute (14 MB for a 5 min podcast). The base64 encoding adds ~33% overhead.
- **Rate limits**: Gemini free tier has low RPM. If generation fails, retry with backoff.
- The `audio_base64` field in the generation response is the **only** way to get the audio bytes alongside the transcript in one call. After that, use `/download` for the raw binary.
