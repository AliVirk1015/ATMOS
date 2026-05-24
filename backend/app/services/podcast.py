import wave
from datetime import datetime

from google import genai
from google.genai import types

from app.core.config import settings
from app.core.database import execute, fetch_all, fetch_one
from app.prompts.system_prompts import PODCAST_PROMPT


def _get_gemini_client() -> genai.Client:
    from google import genai
    return genai.Client(api_key=settings.gemini_api_key)


def _pcm_to_wav(pcm_data: bytes, channels: int = 1, rate: int = 24000, sample_width: int = 2) -> bytes:
    import io
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(sample_width)
        wf.setframerate(rate)
        wf.writeframes(pcm_data)
    return buf.getvalue()


async def _fetch_lesson_context(course_id: str | None, lesson_id: str | None) -> str:
    if not course_id:
        return ""

    if lesson_id:
        rows = await fetch_all(
            'SELECT content FROM lesson_chunk WHERE "lessonId" = $1 LIMIT 5',
            lesson_id,
        )
        if rows:
            return "\n\n".join(r["content"] for r in rows if r["content"])

    rows = await fetch_all(
        """
        SELECT lc.content FROM lesson_chunk lc
        JOIN lesson l ON l.id = lc."lessonId"
        JOIN module m ON m.id = l."moduleId"
        WHERE m."courseId" = $1
        LIMIT 10
        """,
        course_id,
    )
    if not rows:
        return ""

    chunks = [r["content"] for r in rows if r["content"]]
    return "\n\n---\n\n".join(chunks[:5])


async def _generate_transcript(
    topic: str,
    context: str,
    language: str,
    duration_minutes: int,
) -> str:
    client = _get_gemini_client()
    word_count = duration_minutes * 150

    context_section = (
        f"Use this lesson content as reference:\n{context}\n\n"
        if context
        else "Generate the podcast on the topic provided."
    )

    prompt = PODCAST_PROMPT.format(
        topic=topic,
        context_section=context_section,
        language=language,
        duration_minutes=duration_minutes,
        word_count=word_count,
    )

    response = client.models.generate_content(
        model="gemini-2.5-flash-preview-tts",
        contents=prompt,
    )
    return response.text or ""


def _split_transcript_for_duration(transcript: str, num_chunks: int) -> list[str]:
    lines = transcript.strip().split("\n")
    if len(lines) <= num_chunks * 8:
        return [transcript]

    total = len(lines)
    chunk_size = total // num_chunks
    chunks = []
    for i in range(num_chunks):
        start = i * chunk_size
        end = total if i == num_chunks - 1 else (i + 1) * chunk_size
        chunk_text = "\n".join(lines[start:end])
        chunks.append(chunk_text)
    return chunks


async def _generate_audio_chunk(
    transcript_chunk: str,
    voice_a: str,
    voice_b: str,
) -> bytes:
    client = _get_gemini_client()
    response = client.models.generate_content(
        model="gemini-2.5-flash-preview-tts",
        contents=transcript_chunk,
        config=types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                multi_speaker_voice_config=types.MultiSpeakerVoiceConfig(
                    speaker_voice_configs=[
                        types.SpeakerVoiceConfig(
                            speaker="Host A",
                            voice_config=types.VoiceConfig(
                                prebuilt_voice_config=types.PrebuiltVoiceConfig(
                                    voice_name=voice_a,
                                )
                            )
                        ),
                        types.SpeakerVoiceConfig(
                            speaker="Host B",
                            voice_config=types.VoiceConfig(
                                prebuilt_voice_config=types.PrebuiltVoiceConfig(
                                    voice_name=voice_b,
                                )
                            )
                        ),
                    ]
                )
            )
        )
    )
    if not response.candidates:
        raise ValueError("No audio generated: model returned no candidates (content may be blocked)")
    candidate = response.candidates[0]
    if not candidate.content:
        raise ValueError("No audio generated: model returned empty content")
    if not candidate.content.parts:
        raise ValueError("No audio generated: model returned no parts")
    inline_data = candidate.content.parts[0].inline_data
    if not inline_data or not inline_data.data:
        raise ValueError("No audio generated: model returned empty audio data")
    return inline_data.data


async def _generate_audio(
    transcript: str,
    voice_a: str,
    voice_b: str,
    duration_minutes: int,
) -> tuple[bytes, int]:
    num_chunks = 1 if duration_minutes <= 2 else (2 if duration_minutes <= 3 else 3)
    raw_pcm = b""

    if num_chunks == 1:
        pcm = await _generate_audio_chunk(transcript, voice_a, voice_b)
        raw_pcm = pcm
    else:
        chunk_texts = _split_transcript_for_duration(transcript, num_chunks)
        for chunk_text in chunk_texts:
            pcm = await _generate_audio_chunk(chunk_text, voice_a, voice_b)
            raw_pcm += pcm

    wav_bytes = _pcm_to_wav(raw_pcm)
    duration_seconds = len(raw_pcm) // (24000 * 2)
    return wav_bytes, duration_seconds


async def generate_podcast(
    topic: str,
    voice_host_a: str,
    voice_host_b: str,
    language: str,
    duration_minutes: int,
    course_id: str | None,
    lesson_id: str | None,
    user_id: str = "",
) -> dict:
    context = await _fetch_lesson_context(course_id, lesson_id)
    transcript = await _generate_transcript(topic, context, language, duration_minutes)
    wav_bytes, duration_seconds = await _generate_audio(
        transcript, voice_host_a, voice_host_b, duration_minutes
    )

    row = await fetch_one(
        """
        INSERT INTO podcast (user_id, course_id, lesson_id, topic, transcript, audio_data, duration_seconds, voice_host_a, voice_host_b, language)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id, created_at
        """,
        user_id, course_id, lesson_id, topic, transcript, wav_bytes, duration_seconds, voice_host_a, voice_host_b, language,
    )

    return {
        "id": row["id"],
        "topic": topic,
        "transcript": transcript,
        "duration_seconds": duration_seconds,
        "voice_host_a": voice_host_a,
        "voice_host_b": voice_host_b,
        "language": language,
        "created_at": row["created_at"],
    }


async def list_podcasts(user_id: str | None = None) -> list[dict]:
    sql = """
        SELECT id, topic, duration_seconds, voice_host_a, voice_host_b, language, created_at
        FROM podcast
    """
    if user_id:
        sql += ' WHERE user_id = $1 ORDER BY created_at DESC'
        rows = await fetch_all(sql, user_id)
    else:
        sql += " ORDER BY created_at DESC"
        rows = await fetch_all(sql)

    return [
        {
            "id": r["id"],
            "topic": r["topic"],
            "duration_seconds": r["duration_seconds"],
            "voice_host_a": r["voice_host_a"],
            "voice_host_b": r["voice_host_b"],
            "language": r["language"],
            "created_at": r["created_at"],
        }
        for r in rows
    ]


async def get_podcast(podcast_id: str) -> dict | None:
    row = await fetch_one(
        """
        SELECT id, topic, transcript, duration_seconds, voice_host_a, voice_host_b, language, created_at
        FROM podcast WHERE id = $1
        """,
        podcast_id,
    )
    if not row:
        return None
    return {
        "id": row["id"],
        "topic": row["topic"],
        "transcript": row["transcript"],
        "duration_seconds": row["duration_seconds"],
        "voice_host_a": row["voice_host_a"],
        "voice_host_b": row["voice_host_b"],
        "language": row["language"],
        "created_at": row["created_at"],
    }


async def get_podcast_audio(podcast_id: str) -> tuple[bytes, datetime] | tuple[None, None]:
    row = await fetch_one(
        "SELECT audio_data, created_at FROM podcast WHERE id = $1",
        podcast_id,
    )
    if not row:
        return None, None
    return row["audio_data"], row["created_at"]