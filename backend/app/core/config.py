from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "atomlearn Backend"
    debug: bool = False
    cors_origins: list[str] = ["http://localhost:3000"]

    # Database
    database_url: str = ""

    # LLM API Keys
    groq_api_key: str = ""
    gemini_api_key: str = ""
    openai_api_key: str | None = None
    anthropic_api_key: str | None = None

    # Model names (central registry)
    groq_quality_model: str = "openai/gpt-oss-120b"
    groq_fast_model: str = "openai/gpt-oss-20b"
    groq_quality_fallback: str = "llama-3.3-70b-versatile"
    groq_fast_fallback: str = "llama-3.1-8b-instant"
    gemini_default_model: str = "gemini-2.0-flash"


settings = Settings()
