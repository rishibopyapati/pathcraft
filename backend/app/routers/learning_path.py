from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
import uuid
from datetime import datetime, timedelta

from app.models.learning_path import (
    LearningPathRequest,
    JobResponse,
    JobStatus,
    LearningPathResult,
    RescheduleRequest,
)
from app.services.n8n_service import N8NService
from app.services.job_manager import job_manager
from app.services.google_calendar_service import calendar_service
from app.dependencies import get_current_user

router = APIRouter()
n8n_service = N8NService()


@router.post("/learning-path", response_model=JobResponse)
async def create_learning_path(
    request: LearningPathRequest,
    background_tasks: BackgroundTasks,
    current_user=Depends(get_current_user),
):
    """Create a new learning path"""
    job_id = str(uuid.uuid4())

    # Create job record
    await job_manager.create_job(job_id, current_user["_id"], request.dict())

    # Trigger n8n workflow in background
    background_tasks.add_task(
        process_learning_path,
        job_id,
        request,
    )

    return JobResponse(
        job_id=job_id,
        status="pending",
        message="Learning path generation started",
    )


@router.get("/learning-path/history", response_model=list[JobStatus])
async def list_history(current_user=Depends(get_current_user)):
    """List recent jobs for the current user"""
    return await job_manager.list_user_jobs(current_user["_id"])


@router.get("/learning-path/{job_id}", response_model=JobStatus)
async def get_job_status(
    job_id: str,
    current_user=Depends(get_current_user),
):
    """Get the status of a learning path generation job"""
    job = await job_manager.get_job(job_id, current_user["_id"])

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return job


@router.get("/learning-path/{job_id}/result", response_model=LearningPathResult)
async def get_job_result(
    job_id: str,
    current_user=Depends(get_current_user),
):
    """Get the result of a completed learning path generation"""
    job = await job_manager.get_job(job_id, current_user["_id"])

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.status != "completed":
        raise HTTPException(
            status_code=400,
            detail=f"Job is not completed. Current status: {job.status}",
        )

    result = await job_manager.get_result(job_id, current_user["_id"])

    if not result:
        raise HTTPException(status_code=404, detail="Result not found")

    return result


async def process_learning_path(job_id: str, request: LearningPathRequest):
    """Background task to process learning path generation"""
    try:
        await job_manager.update_status(job_id, "processing", 10)
        
        result = await n8n_service.trigger_workflow(request.dict())
        
        await job_manager.update_status(job_id, "processing", 50)
        
        parsed_result = n8n_service.parse_response(result, request)
        await job_manager.complete_job(job_id, parsed_result)
    except Exception as e:
        await job_manager.fail_job(job_id, str(e))


@router.post("/learning-path/{job_id}/reschedule")
async def reschedule_learning_path(
    job_id: str,
    reschedule_request: RescheduleRequest,
    current_user=Depends(get_current_user),
):
    """Reschedule a learning path by extending it for missed days"""
    # Get the job
    job = await job_manager.get_job(job_id, current_user["_id"])
    
    if not job:
        raise HTTPException(status_code=404, detail="Learning path not found")
    
    if job.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Can only reschedule completed learning paths"
        )
    
    # Get the result to find end date
    job_data = await job_manager.get_job_with_result(job_id, current_user["_id"])
    result = job_data.get("result") if job_data else None
    
    if not result:
        raise HTTPException(status_code=404, detail="Learning path result not found")
    
    try:
        # Calculate new end date
        original_end = datetime.fromisoformat(result.get("end_date", result.get("start_date")))
        new_end_date = original_end + timedelta(days=reschedule_request.missed_days)
        
        # Update calendar events if event IDs exist
        calendar_result = {"success": True, "message": "No calendar events to update"}
        event_ids = result.get("event_ids", [])
        
        if event_ids and len(event_ids) > 0:
            calendar_result = await calendar_service.reschedule_events(
                event_ids=event_ids,
                missed_days=reschedule_request.missed_days,
                topic=result.get("topic", "Learning Path"),
                original_start_date=result.get("start_date")
            )
        
        # Update the result with new information
        result["end_date"] = new_end_date.isoformat()
        result["missed_days"] = reschedule_request.missed_days
        result["rescheduled_at"] = datetime.utcnow().isoformat()
        result["calendar_updated"] = calendar_result.get("success", False)
        result["calendar_message"] = calendar_result.get("message", "")
        
        # Update in MongoDB
        await job_manager.jobs_collection.update_one(
            {"job_id": job_id},
            {"$set": {"result": result}}
        )
        
        return {
            "success": True,
            "message": f"Learning path rescheduled by {reschedule_request.missed_days} day(s)",
            "new_end_date": new_end_date.strftime("%Y-%m-%d"),
            "missed_days": reschedule_request.missed_days,
            "calendar_updated": calendar_result.get("success", False),
            "calendar_message": calendar_result.get("message", ""),
            "updated_events": calendar_result.get("updated_events", 0)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to reschedule: {str(e)}"
        )


@router.post("/learning-path/{job_id}/auto-reschedule")
async def auto_reschedule_learning_path(
    job_id: str,
    current_user=Depends(get_current_user),
):
    job = await job_manager.get_job(job_id, current_user["_id"])
    
    if not job:
        raise HTTPException(status_code=404, detail="Learning path not found")
    
    if job.status != "completed":
        raise HTTPException(
            status_code=400,
            detail="Can only reschedule completed learning paths"
        )
    
    # Get the result
    job_data = await job_manager.get_job_with_result(job_id, current_user["_id"])
    result = job_data.get("result") if job_data else None
    
    if not result:
        raise HTTPException(status_code=404, detail="Learning path result not found")
    
    try:
        # Parse dates
        start_date = datetime.fromisoformat(result.get("start_date"))
        current_date = datetime.now()
        
        # Calculate days that should have passed
        days_passed = (current_date - start_date).days
        
        # Get original duration from job data
        original_days = result.get("days", 7)
        
        # If current date is past the original end date, calculate missed days
        expected_end = start_date + timedelta(days=original_days)
        
        if current_date > expected_end:
            # Calculate how many days late we are
            missed_days = (current_date - expected_end).days
            
            if missed_days > 0:
                # Update calendar events if event IDs exist
                calendar_result = {"success": True, "message": "No calendar events to update"}
                event_ids = result.get("event_ids", [])
                
                if event_ids and len(event_ids) > 0:
                    calendar_result = await calendar_service.reschedule_events(
                        event_ids=event_ids,
                        missed_days=missed_days,
                        topic=result.get("topic", "Learning Path"),
                        original_start_date=result.get("start_date")
                    )
                
                # Reschedule automatically
                new_end_date = expected_end + timedelta(days=missed_days)
                
                result["end_date"] = new_end_date.isoformat()
                result["missed_days"] = missed_days
                result["auto_rescheduled_at"] = datetime.utcnow().isoformat()
                result["calendar_updated"] = calendar_result.get("success", False)
                result["calendar_message"] = calendar_result.get("message", "")
                # Update in MongoDB
                await job_manager.jobs_collection.update_one(
                    {"job_id": job_id},
                    {"$set": {"result": result}}
                )
                job_manager.jobs[job_id]["result"] = result
                
                return {
                    "success": True,
                    "rescheduled": True,
                    "message": f"Automatically rescheduled by {missed_days} day(s)",
                    "new_end_date": new_end_date.strftime("%Y-%m-%d"),
                    "missed_days": missed_days,
                    "calendar_updated": calendar_result.get("success", False),
                    "calendar_message": calendar_result.get("message", ""),
                    "updated_events": calendar_result.get("updated_events", 0)
                }
        
        return {
            "success": True,
            "rescheduled": False,
            "message": "No rescheduling needed - you're on track!",
            "days_remaining": (expected_end - current_date).days
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to auto-reschedule: {str(e)}"
        )

