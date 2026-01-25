from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import datetime, date

class LearningPathRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=200)
    days: int = Field(..., ge=1, le=90)
    start_date: Optional[str] = None  # Can be "tomorrow", "next Monday", or ISO date
    
    @field_validator('start_date')
    @classmethod
    def validate_start_date(cls, v):
        if v is None:
            return None
        # Validate format if it's a date string
        if v not in ["tomorrow", "today"] and not v.startswith("next"):
            try:
                datetime.fromisoformat(v)
            except ValueError:
                raise ValueError("Invalid date format. Use ISO format (YYYY-MM-DD) or 'tomorrow', 'next Monday', etc.")
        return v

class JobResponse(BaseModel):
    job_id: str
    status: str
    message: str

class JobStatus(BaseModel):
    job_id: str
    status: str  # pending, processing, completed, failed
    progress: int = 0
    created_at: datetime
    updated_at: datetime
    error: Optional[str] = None

class LearningPathResult(BaseModel):
    success: bool
    document_url: str
    events_created: int
    start_date: str
    end_date: Optional[str] = None
    missed_days: int = 0
    can_reschedule: bool = False
    event_ids: List[str] = []  # Store Google Calendar event IDs for rescheduling
    topic: Optional[str] = None
    days: Optional[int] = None

class DayProgress(BaseModel):
    day_number: int
    scheduled_date: str
    completed: bool = False
    skipped: bool = False

class RescheduleRequest(BaseModel):
    job_id: str
    missed_days: int = Field(..., ge=1, le=30, description="Number of days missed")
    end_date: str
    topic: str
    days: int
