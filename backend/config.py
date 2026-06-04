from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    app_name: str = "BrewTrack"
    app_env: str = "production"
    database_url: str = "sqlite:////app/data/homebrew.db"
    backend_port: int = 5555
    frontend_port: int = 5656

    notifications_enabled: bool = True
    discord_webhook_url: Optional[str] = None
    telegram_bot_token: Optional[str] = None
    telegram_chat_id: Optional[str] = None

    default_temperature_unit: str = "C"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
