from typing import Optional, List, Dict
from datetime import datetime
from app.models.learning_path import JobStatus, LearningPathResult
from pymongo import MongoClient
from app.config import settings

# MongoDB connection
client = MongoClient(settings.MONGODB_URI)
db = client[settings.MONGODB_DB]
jobs_collection = db["jobs"]


class JobManager:
    """MongoDB-based job storage"""
    
    def __init__(self):
        pass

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
        jobs_collection.insert_one(job_data)
        return self._to_status(job_data)

    def get_job(self, job_id: str, user_id: str) -> Optional[JobStatus]:
        job_data = jobs_collection.find_one({"id": job_id, "user_id": user_id}, {"_id": 0})
        if job_data:
            return self._to_status(job_data)
        return None

    def update_status(self, job_id: str, status: str, progress: int, error: Optional[str] = None):
        update_data = {
            "status": status,
            "progress": progress,
            "updated_at": datetime.utcnow()
        }
        if error:
            update_data["error"] = error
        jobs_collection.update_one({"id": job_id}, {"$set": update_data})

    def complete_job(self, job_id: str, result: LearningPathResult):
        update_data = {
            "status": "completed",
            "progress": 100,
            "updated_at": datetime.utcnow(),
            "result": result.model_dump()
        }
        jobs_collection.update_one({"id": job_id}, {"$set": update_data})

    def fail_job(self, job_id: str, error: str):
        update_data = {
            "status": "failed",
            "error": error,
            "updated_at": datetime.utcnow()
        }
        jobs_collection.update_one({"id": job_id}, {"$set": update_data})

    def get_result(self, job_id: str, user_id: str) -> Optional[LearningPathResult]:
        job_data = jobs_collection.find_one({"id": job_id, "user_id": user_id}, {"_id": 0})
        if job_data and job_data.get("result"):
            return LearningPathResult(**job_data["result"])
        return None

    def list_user_jobs(self, user_id: str) -> List[JobStatus]:
        jobs = list(jobs_collection.find({"user_id": user_id}, {"_id": 0}))
        return [self._to_status(job) for job in jobs]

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
