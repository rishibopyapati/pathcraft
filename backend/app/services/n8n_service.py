import httpx
from app.config import settings
from app.models.learning_path import LearningPathRequest, LearningPathResult
from datetime import datetime, timedelta
import re

class N8NService:
    def __init__(self):
        self.webhook_url = settings.N8N_WEBHOOK_URL
        self.api_key = settings.N8N_API_KEY
    
    async def trigger_workflow(self, data: dict) -> dict:
        """Trigger the n8n workflow via webhook"""
        try:
            async with httpx.AsyncClient(timeout=300.0) as client:
                headers = {}
                if self.api_key:
                    headers["Authorization"] = f"Bearer {self.api_key}"
                
                # Send the data directly as JSON (webhook accepts the structured data)
                payload = {
                    "topic": data.get("topic"),
                    "days": data.get("days"),
                    "start_date": data.get("start_date") or "today"
                }
                
                print(f"[N8N] Sending request to: {self.webhook_url}")
                print(f"[N8N] Payload: {payload}")
                
                response = await client.post(
                    self.webhook_url,
                    json=payload,
                    headers=headers
                )
                
                print(f"[N8N] Response status: {response.status_code}")
                print(f"[N8N] Response body: {response.text[:500]}")
                
                response.raise_for_status()
                return response.json()
                
        except httpx.HTTPStatusError as e:
            error_detail = e.response.text
            print(f"[N8N ERROR] Status {e.response.status_code}: {error_detail}")
            raise Exception(f"N8N workflow failed: {error_detail}")
        except httpx.TimeoutException:
            print(f"[N8N ERROR] Request timeout after 300 seconds")
            raise Exception("N8N workflow timeout - the AI agent is taking too long. Try with fewer days.")
        except Exception as e:
            print(f"[N8N ERROR] Connection error: {str(e)}")
            raise Exception(f"N8N connection error: {str(e)}")
    
    def _format_message(self, data: dict) -> str:
        """Format the request data into a chat message for n8n"""
        topic = data.get("topic")
        days = data.get("days")
        start_date = data.get("start_date") or "today"
        
        return f"Create a {days}-day learning path for {topic} starting {start_date}"
    
    def parse_response(self, response: dict, request: LearningPathRequest) -> LearningPathResult:
        """Parse n8n response into LearningPathResult"""
        # N8N workflow returns JSON with these fields
        # Try multiple field name variations
        document_url = (
            response.get("documentUrl") or 
            response.get("document_url") or 
            response.get("docUrl") or 
            response.get("doc_url") or
            response.get("google_doc_url") or
            response.get("googleDocUrl") or
            ""
        )
        
        # Handle if it's nested in another object
        if not document_url and isinstance(response.get("data"), dict):
            document_url = (
                response["data"].get("documentUrl") or
                response["data"].get("document_url") or
                response["data"].get("docUrl") or
                ""
            )
        
        # Extract events created
        events_created = (
            response.get("eventsCreated") or
            response.get("events_created") or
            response.get("eventsAdded") or
            request.days
        )
        
        if isinstance(events_created, str):
            try:
                events_created = int(events_created)
            except (ValueError, TypeError):
                events_created = request.days
        
        # Extract event IDs from response
        event_ids = (
            response.get("eventIds") or
            response.get("event_ids") or
            response.get("calendarEventIds") or
            response.get("calendar_event_ids") or
            []
        )
        
        # Handle if it's nested
        if not event_ids and isinstance(response.get("data"), dict):
            event_ids = (
                response["data"].get("eventIds") or
                response["data"].get("event_ids") or
                []
            )
        
        # Ensure it's a list
        if not isinstance(event_ids, list):
            event_ids = []
        
        # Calculate dates
        start_date = self._parse_start_date(request.start_date)
        end_date = start_date + timedelta(days=request.days - 1)
        
        return LearningPathResult(
            success=True,
            document_url=document_url,
            events_created=int(events_created) if events_created else request.days,
            start_date=start_date.isoformat(),
            end_date=end_date.isoformat(),
            topic=request.topic,
            days=request.days,
            event_ids=event_ids
        )
    
    def _parse_start_date(self, start_date_str: str = None) -> datetime:
        """Parse start date string into datetime"""
        if not start_date_str or start_date_str == "today":
            return datetime.now()
        elif start_date_str == "tomorrow":
            return datetime.now() + timedelta(days=1)
        elif start_date_str.startswith("next"):
            # Simple implementation - can be enhanced
            return datetime.now() + timedelta(days=1)
        else:
            return datetime.fromisoformat(start_date_str)
