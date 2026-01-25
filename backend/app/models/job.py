from pydantic import BaseModel
from typing import Optional

class JobRequest(BaseModel):
    topic: str
    days: int
    startDate: str

class JobStatus(BaseModel):
    status: str
    progress: int = 0

class JobResult(BaseModel):
    documentUrl: str
    calendarEvents: int
    startDate: str
    endDate: str
