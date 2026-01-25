# Learning Path Performance Diagnostic Report

## 🔴 Critical Issues Found

### 1. N8N Workflow Not Properly Configured
**Status:** ❌ FAILING  
**Issue:** The n8n webhook at `https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook` is returning error: `{"message":"Error in workflow"}`

**Root Causes:**
- The workflow deployed in n8n cloud is likely the basic template (from `n8n/workflows/learning-path-generator.json`)
- The actual AI-powered workflow (from `modified_n8n_workflow.json`) is NOT deployed
- Missing or misconfigured credentials in n8n cloud:
  - Google Gemini API credentials
  - SerpAPI credentials  
  - Google Docs OAuth2
  - Google Calendar OAuth2

### 2. Backend Timeout Configuration
**Current:** 300 seconds (5 minutes)  
**Location:** `backend/app/services/n8n_service.py` line 13

```python
async with httpx.AsyncClient(timeout=300.0) as client:
```

**Why it takes so long:**
The AI agent needs to:
1. Research with SerpAPI (2-3 API calls)
2. Create Google Document
3. Update Google Document with full curriculum
4. Create individual Google Calendar events (one per day)
5. Format and return response

For a 30-day learning path, this could take 2-5 minutes with all API calls.

### 3. Missing Error Details
**Issue:** Backend doesn't show detailed n8n error messages to help diagnose issues

---

## ✅ What's Working

1. **Backend Server:** Running on http://localhost:8000
2. **Frontend Server:** Running on http://localhost:5173
3. **MongoDB Connection:** Connected successfully
4. **Health Endpoint:** Responding correctly

---

## 🔧 Required Actions (Priority Order)

### URGENT: Fix N8N Workflow

#### Option A: Deploy Complete Workflow to N8N Cloud
1. Log into https://jayanth16.app.n8n.cloud
2. Create new workflow
3. Import `modified_n8n_workflow.json`
4. Configure all credentials:
   - Google Gemini API (credential ID: `xqSuwhJ4UanrSjkQ`)
   - SerpAPI (credential ID: `TvOQhWd00ZykYO8h`)
   - Google Docs OAuth2 (credential ID: `bitIoFQ4YMJ3Wqpj`)
   - Google Calendar OAuth2 (credential ID: `h7ZSdSGrvbRCjFVp`)
5. Update Google Docs folder ID: `14zgI4LxM40-xWa4SKL2N00GBTB3lUgnA`
6. Update Calendar email: `jayanth16122005@gmail.com`
7. **ACTIVATE** the workflow (critical!)
8. Copy the webhook URL
9. Update `backend/.env` with correct webhook URL

#### Option B: Run N8N Locally (If Docker Available)
1. Install Docker Desktop
2. Run: `docker compose up n8n`
3. Access n8n at http://localhost:5678
4. Import and configure workflow
5. Update backend .env to: `N8N_WEBHOOK_URL=http://localhost:5678/webhook/learning-path-webhook`

### RECOMMENDED: Improve Backend Error Handling
Add detailed logging to see exact n8n errors:

```python
# In backend/app/services/n8n_service.py
async def trigger_workflow(self, data: dict) -> dict:
    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            # ... existing code ...
            response = await client.post(...)
            response.raise_for_status()
            return response.json()
    except httpx.HTTPStatusError as e:
        # Log the full error response
        error_detail = e.response.text
        logger.error(f"N8N workflow error: {error_detail}")
        raise Exception(f"N8N error: {error_detail}")
    except Exception as e:
        logger.error(f"N8N connection error: {str(e)}")
        raise
```

### OPTIONAL: Add Progress Updates
- Implement WebSocket connection for real-time progress
- Show "Researching resources...", "Creating document...", "Adding calendar events..." messages
- This helps users understand why it takes time

---

## 📊 Expected Performance

### With Proper N8N Setup:
- **7-day learning path:** 1-2 minutes
- **14-day learning path:** 2-3 minutes  
- **30-day learning path:** 3-5 minutes

### Breakdown:
- SerpAPI research: 30-60 seconds
- Document creation: 10-20 seconds
- Calendar events: 5-10 seconds per day
- AI generation: 60-120 seconds

---

## 🧪 Quick Test

Test the n8n webhook directly:

```powershell
$body = @{
    topic = "Python Basics"
    days = 3
    start_date = "today"
} | ConvertTo-Json

Invoke-WebRequest -Uri "https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body `
    -UseBasicParsing
```

**Expected Response:** JSON with `documentUrl`, `eventsCreated`, `startDate`, `endDate`  
**Current Response:** `{"message":"Error in workflow"}`

---

## 📝 Next Steps

1. **IMMEDIATE:** Fix n8n workflow configuration (Option A above)
2. **TODAY:** Test with small learning path (3-5 days)
3. **THIS WEEK:** Add better error messages and logging
4. **FUTURE:** Add WebSocket progress updates

---

## 🔗 References

- N8N Setup Guide: `N8N_SETUP_QUICK_REFERENCE.md`
- Modified Workflow: `modified_n8n_workflow.json`
- Backend Service: `backend/app/services/n8n_service.py`
- N8N Cloud Dashboard: https://jayanth16.app.n8n.cloud
