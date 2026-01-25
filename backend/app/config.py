from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    N8N_WEBHOOK_URL: str
    N8N_API_KEY: str = ""
    N8N_CALENDAR_WEBHOOK_URL: str = ""  # Optional: Webhook for calendar rescheduling
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175", "http://127.0.0.1:5175", "http://localhost:3000", "http://127.0.0.1:3000"]
    API_PORT: int = 8000
    REDIS_URL: str = "redis://localhost:6379"
    MONGODB_URI: str = "mongodb://localhost:27017/"
    MONGODB_DB: str = "learning_path_db"
    DATABASE_URL: str = "sqlite+aiosqlite:///./learning_path.db"  # Fallback for SQLAlchemy
    SECRET_KEY: str = "dev-secret-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    
    class Config:
        env_file = ".env"

settings = Settings()
