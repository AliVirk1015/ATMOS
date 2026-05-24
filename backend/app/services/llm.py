from __future__ import annotations

import json
from collections.abc import AsyncIterator
from enum import Enum
from typing import Any

from openai import AsyncOpenAI

from app.core.config import settings


_client_cache: dict[str, Any] = {}


def _get_groq_client() -> AsyncOpenAI:
    if "groq" not in _client_cache:
        _client_cache["groq"] = AsyncOpenAI(
            api_key=settings.groq_api_key,
            base_url="https://api.groq.com/openai/v1",
        )
    return _client_cache["groq"]


def _get_gemini_client():
    if "gemini" not in _client_cache:
        from google import genai

        _client_cache["gemini"] = genai.Client(api_key=settings.gemini_api_key)
    return _client_cache["gemini"]


class Provider(str, Enum):
    GROQ = "groq"
    GEMINI = "gemini"


def _build_messages(prompt: str, system: str | None = None) -> list[dict[str, str]]:
    messages: list[dict[str, str]] = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})
    return messages


async def generate(
    prompt: str,
    *,
    provider: Provider,
    model: str | None = None,
    system: str | None = None,
    json_mode: bool = False,
) -> str:
    if provider == Provider.GROQ:
        return await _groq_generate(
            prompt, model or settings.groq_quality_model, system, json_mode
        )
    elif provider == Provider.GEMINI:
        return await _gemini_generate(
            prompt, model or settings.gemini_default_model, system
        )
    raise ValueError(f"Unknown provider: {provider}")


async def generate_stream(
    prompt: str,
    *,
    provider: Provider,
    model: str | None = None,
    system: str | None = None,
) -> AsyncIterator[str]:
    if provider == Provider.GROQ:
        async for chunk in _groq_stream(
            prompt, model or settings.groq_quality_model, system
        ):
            yield chunk
    elif provider == Provider.GEMINI:
        async for chunk in _gemini_stream(
            prompt, model or settings.gemini_default_model, system
        ):
            yield chunk
    else:
        raise ValueError(f"Unknown provider: {provider}")


async def generate_structured(
    prompt: str,
    *,
    provider: Provider,
    model: str | None = None,
    system: str | None = None,
) -> dict[str, Any]:
    raw = await generate(
        prompt, provider=provider, model=model, system=system, json_mode=True
    )
    return json.loads(raw)


async def generate_safe(
    prompt: str,
    *,
    providers: list[Provider] | None = None,
    model: str | None = None,
    system: str | None = None,
    json_mode: bool = False,
    fallback: str = "",
) -> str:
    if providers is None:
        providers = [Provider.GROQ, Provider.GEMINI]
    for provider in providers:
        try:
            return await generate(
                prompt,
                provider=provider,
                model=model,
                system=system,
                json_mode=json_mode,
            )
        except Exception:
            continue
    return fallback


async def _groq_generate(
    prompt: str, model: str, system: str | None = None, json_mode: bool = False
) -> str:
    client = _get_groq_client()
    kwargs: dict[str, Any] = {
        "model": model,
        "messages": _build_messages(prompt, system),
        "temperature": 0.7,
        "max_tokens": 4096,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}
    try:
        response = await client.chat.completions.create(**kwargs)
        return response.choices[0].message.content or ""
    except Exception:
        fallback_model = (
            settings.groq_quality_fallback
            if model == settings.groq_quality_model
            else settings.groq_fast_fallback
        )
        kwargs["model"] = fallback_model
        response = await client.chat.completions.create(**kwargs)
        return response.choices[0].message.content or ""


async def _groq_stream(
    prompt: str, model: str, system: str | None = None
) -> AsyncIterator[str]:
    client = _get_groq_client()
    stream = await client.chat.completions.create(
        model=model,
        messages=_build_messages(prompt, system),
        temperature=0.7,
        max_tokens=4096,
        stream=True,
    )
    async for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta


async def _gemini_generate(prompt: str, model: str, system: str | None = None) -> str:
    from google import genai

    client = _get_gemini_client()
    config = (
        genai.types.GenerateContentConfig(system_instruction=system) if system else None
    )
    response = await client.aio.models.generate_content(
        model=model, contents=prompt, config=config
    )
    return response.text or ""


async def _gemini_stream(
    prompt: str, model: str, system: str | None = None
) -> AsyncIterator[str]:
    from google import genai

    client = _get_gemini_client()
    config = (
        genai.types.GenerateContentConfig(system_instruction=system) if system else None
    )
    stream = await client.aio.models.generate_content_stream(
        model=model, contents=prompt, config=config
    )
    async for chunk in stream:
        if chunk.text:
            yield chunk.text
