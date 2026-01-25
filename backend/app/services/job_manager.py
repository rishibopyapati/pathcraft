from typing import Optional, List, Dict
from datetime import datetime
from app.models.learning_path import JobStatus, LearningPathResult
from app.database.mongodb import mongodb
from bson import ObjectId


class JobManager:
    """MongoDB-based job storage"""
    
    def __init__(self):
        # Keep in-memory cache for active jobs (optional)
        self.active_jobs: Dict[str, Dict] = {}

    @property
    def jobs_collection(self):
        """Lazy load jobs collection"""
        return mongodb.get_collection("learning_path_jobs")

    async def create_job(self, job_id: str, user_id: str, request_data: dict) -> JobStatus:
        job_data = {
            "job_id": job_id,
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
        
        # Store in MongoDB
        await self.jobs_collection.insert_one(job_data)
        
        # Cache in memory
        self.active_jobs[job_id] = job_data
        
        return self._to_status(job_data)

    async def get_job(self, job_id: str, user_id: str) -> Optional[JobStatus]:
        # Try cache first
        if job_id in self.active_jobs:
            job_data = self.active_jobs[job_id]
            if job_data["user_id"] == user_id:
                return self._to_status(job_data)
        
        # Fetch from MongoDB
        job_data = await self.jobs_collection.find_one({
            "job_id": job_id,
            "user_id": user_id
        })
        
        if job_data:
            self.active_jobs[job_id] = job_data
            return self._to_status(job_data)
        
        return None

    async def update_status(self, job_id: str, status: str, progress: int, error: Optional[str] = None):
        update_data = {
            "status": status,
            "progress": progress,
            "updated_at": datetime.utcnow()
        }
        if error:
            update_data["error"] = error
        
        # Update MongoDB
        await self.jobs_collection.update_one(
            {"job_id": job_id},
            {"$set": update_data}
        )
        
        # Update cache
        if job_id in self.active_jobs:
            self.active_jobs[job_id].update(update_data)

    async def complete_job(self, job_id: str, result: LearningPathResult):
        result_dict = result.model_dump()
        
        update_data = {
            "status": "completed",
            "progress": 100,
            "updated_at": datetime.utcnow(),
            "result": result_dict
        }
        
        # Update MongoDB
        await self.jobs_collection.update_one(
            {"job_id": job_id},
            {"$set": update_data}
        )
        
        # Update cache
        if job_id in self.active_jobs:
            self.active_jobs[job_id].update(update_data)

    async def fail_job(self, job_id: str, error: str):
        update_data = {
            "status": "failed",
            "error": error,
            "updated_at": datetime.utcnow()
        }
        
        # Update MongoDB
        await self.jobs_collection.update_one(
            {"job_id": job_id},
            {"$set": update_data}
        )
        
        # Update cache
        if job_id in self.active_jobs:
            self.active_jobs[job_id].update(update_data)

    async def get_result(self, job_id: str, user_id: str) -> Optional[LearningPathResult]:
        job_data = await self.jobs_collection.find_one({
            "job_id": job_id,
            "user_id": user_id
        })
        
        if job_data and job_data.get("result"):
            return LearningPathResult(**job_data["result"])
        
        return None

    async def list_user_jobs(self, user_id: str, limit: int = 50) -> List[JobStatus]:
        cursor = self.jobs_collection.find(
            {"user_id": user_id}
        ).sort("created_at", -1).limit(limit)
        
        jobs = await cursor.to_list(length=limit)
        return [self._to_status(job) for job in jobs]
    
    async def get_job_with_result(self, job_id: str, user_id: str) -> Optional[dict]:
        """Get complete job data including result"""
        job_data = await self.jobs_collection.find_one({
            "job_id": job_id,
            "user_id": user_id
        })
        
        if job_data:
            # Remove MongoDB _id field
            if "_id" in job_data:
                del job_data["_id"]
        
        return job_data

    @staticmethod
    def _to_status(job_data: dict) -> JobStatus:
        return JobStatus(
            job_id=job_data["job_id"],
            status=job_data["status"],
            progress=job_data["progress"],
            error=job_data.get("error"),
            created_at=job_data["created_at"],
            updated_at=job_data["updated_at"],
        )


# Singleton instance
job_manager = JobManager()
