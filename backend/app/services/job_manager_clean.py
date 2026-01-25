from typing import Optional, List, Dict
from datetime import datetime
from app.models.learning_path import JobStatus, LearningPathResult


class JobManager:
    """In-memory job storage"""
    
    def __init__(self):
        self.jobs: Dict[str, Dict] = {}
        self.user_jobs: Dict[str, List[str]] = {}

    def create_job(self, job_id: str, user_id: str, request_data: dict) -> JobStatus:
        job_data = {
            "id": job_id,
            "user_id": user_id,
            "topic": request_data.get("topic"),
            "days": request_data.get("days"),
            "start_date": request_data.get("start_date"),
            "status": "pending",
            "progress": 0,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "error": None,
            "result": None,
        }
        self.jobs[job_id] = job_data
        
        if user_id not in self.user_jobs:
            self.user_jobs[user_id] = []
        self.user_jobs[user_id].append(job_id)
        
        return self._to_status(job_data)

    def get_job(self, job_id: str, user_id: str) -> Optional[JobStatus]:
        job_data = self.jobs.get(job_id)
        if job_data and job_data["user_id"] == user_id:
            return self._to_status(job_data)
        return None

    def update_status(self, job_id: str, status: str, progress: int, error: Optional[str] = None):
        if job_id in self.jobs:
            self.jobs[job_id]["status"] = status
            self.jobs[job_id]["progress"] = progress
            if error:
                self.jobs[job_id]["error"] = error
            self.jobs[job_id]["updated_at"] = datetime.utcnow()

    def complete_job(self, job_id: str, result: LearningPathResult):
        if job_id in self.jobs:
            self.jobs[job_id]["status"] = "completed"
            self.jobs[job_id]["progress"] = 100
            self.jobs[job_id]["updated_at"] = datetime.utcnow()
            self.jobs[job_id]["result"] = result.model_dump()

    def fail_job(self, job_id: str, error: str):
        if job_id in self.jobs:
            self.jobs[job_id]["status"] = "failed"
            self.jobs[job_id]["error"] = error
            self.jobs[job_id]["updated_at"] = datetime.utcnow()

    def get_result(self, job_id: str, user_id: str) -> Optional[LearningPathResult]:
        job_data = self.jobs.get(job_id)
        if job_data and job_data["user_id"] == user_id and job_data.get("result"):
            return LearningPathResult(**job_data["result"])
        return None

    def list_user_jobs(self, user_id: str) -> List[JobStatus]:
        job_ids = self.user_jobs.get(user_id, [])
        return [self._to_status(self.jobs[jid]) for jid in job_ids if jid in self.jobs]

    @staticmethod
    def _to_status(job_data: dict) -> JobStatus:
        return JobStatus(
            job_id=job_data["id"],
            status=job_data["status"],
            progress=job_data["progress"],
            error=job_data.get("error"),
            created_at=job_data["created_at"],
            updated_at=job_data["updated_at"],
        )
