from datetime import datetime, timedelta
from typing import List, Optional
import httpx
from app.config import settings


class GoogleCalendarService:
    """Service for managing Google Calendar events via n8n webhook"""
    
    def __init__(self):
        # Use n8n webhook for calendar operations
        self.n8n_calendar_webhook = getattr(settings, 'N8N_CALENDAR_WEBHOOK_URL', None)
        
    async def reschedule_events(
        self,
        event_ids: List[str],
        missed_days: int,
        topic: str,
        original_start_date: str
    ) -> dict:
        """
        Reschedule calendar events by shifting them forward
        
        Args:
            event_ids: List of Google Calendar event IDs
            missed_days: Number of days to shift forward
            topic: Learning path topic
            original_start_date: Original start date
            
        Returns:
            dict with success status and updated event count
        """
        if not self.n8n_calendar_webhook:
            # Fallback: just return success without actually updating calendar
            return {
                "success": True,
                "updated_events": 0,
                "message": "Calendar webhook not configured - dates updated in app only"
            }
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    self.n8n_calendar_webhook,
                    json={
                        "action": "reschedule",
                        "event_ids": event_ids,
                        "days_to_shift": missed_days,
                        "topic": topic,
                        "original_start_date": original_start_date
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    return {
                        "success": True,
                        "updated_events": result.get("updated_count", len(event_ids)),
                        "message": f"Successfully rescheduled {len(event_ids)} calendar events"
                    }
                else:
                    return {
                        "success": False,
                        "updated_events": 0,
                        "message": "Failed to update calendar events"
                    }
                    
        except Exception as e:
            # Don't fail the whole reschedule if calendar update fails
            return {
                "success": False,
                "updated_events": 0,
                "message": f"Calendar update error: {str(e)}"
            }
    
    async def delete_events(self, event_ids: List[str]) -> dict:
        """Delete calendar events"""
        if not self.n8n_calendar_webhook:
            return {
                "success": True,
                "deleted_events": 0,
                "message": "Calendar webhook not configured"
            }
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    self.n8n_calendar_webhook,
                    json={
                        "action": "delete",
                        "event_ids": event_ids
                    }
                )
                
                if response.status_code == 200:
                    return {
                        "success": True,
                        "deleted_events": len(event_ids),
                        "message": f"Deleted {len(event_ids)} calendar events"
                    }
                else:
                    return {
                        "success": False,
                        "deleted_events": 0,
                        "message": "Failed to delete calendar events"
                    }
                    
        except Exception as e:
            return {
                "success": False,
                "deleted_events": 0,
                "message": f"Calendar deletion error: {str(e)}"
            }


calendar_service = GoogleCalendarService()
