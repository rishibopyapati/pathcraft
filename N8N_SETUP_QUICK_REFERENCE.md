# N8N Webhook Workflow Setup - Quick Reference

## ⚡ Critical Configuration Points

### 1. Webhook URL (After Activation)
Your n8n instance: `https://jayanth16.app.n8n.cloud`
Webhook Path: `learning-path-webhook`
**Full URL:** `https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook`

Update in backend `.env`:
```
N8N_WEBHOOK_URL=https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook
```

### 2. Required Credentials (Reuse Existing)
- ✅ Google Gemini API
- ✅ SerpAPI
- ✅ Google Docs OAuth2
- ✅ Google Calendar OAuth2

### 3. Custom Configuration Values
**Google Docs Folder ID:** `14zgI4LxM40-xWa4SKL2N00GBTB3lUgnA`
(Update if you want docs created in a different folder)

**Google Calendar Email:** `jayanth16122005@gmail.com`
(Update to your calendar email)

---

## 🚀 Setup Checklist (In Order)

### Phase 1: Backup & Import
- [ ] Export current workflow as backup
- [ ] Create new workflow in n8n
- [ ] Import the modified workflow JSON
- [ ] Save the workflow

### Phase 2: Configure Credentials
- [ ] Webhook node - verify trigger path is "learning-path-webhook"
- [ ] Parse Webhook Data node - already configured
- [ ] AI Agent node - select Google Gemini credentials
- [ ] AI Agent node - select SerpAPI credentials
- [ ] Create Google Docs node - select Google Docs OAuth2 credentials
- [ ] Create Calendar Events node - select Google Calendar OAuth2 credentials
- [ ] Format Response node - already configured

### Phase 3: Customize Settings
- [ ] Update Google Docs folder ID (if needed)
- [ ] Update Google Calendar email address
- [ ] Set webhook timeout if needed (Settings → Webhook)

### Phase 4: Activate & Test
- [ ] Activate workflow (toggle switch ON)
- [ ] Copy Production URL from Webhook node
- [ ] Test with curl
- [ ] Verify response format

### Phase 5: Backend Integration
- [ ] Update backend `.env` with webhook URL
- [ ] Restart backend server
- [ ] Test full flow: Frontend → Backend → N8N

---

## 📋 Expected Request/Response

### Request to Webhook
```json
{
  "topic": "React Hooks",
  "days": 5,
  "start_date": "today"
}
```

### Response from Webhook
```json
{
  "success": true,
  "documentUrl": "https://docs.google.com/document/d/...",
  "eventsCreated": 5,
  "startDate": "2026-01-24",
  "endDate": "2026-01-28",
  "topic": "React Hooks",
  "days": 5
}
```

### Response Format Mapping
N8N Response Field → Backend Processing → Frontend Display
- `documentUrl` → `document_url` → Google Doc Link
- `eventsCreated` → `events_created` → Event Count
- `startDate` → `start_date` → Date Range
- `endDate` → `end_date` → Date Range

---

## 🧪 Testing Sequence

### Test 1: Direct N8N Webhook (After Activation)
```bash
curl -X POST "https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "React Hooks",
    "days": 5,
    "start_date": "today"
  }'
```

**Expected:** Google Doc created + Calendar events created + JSON response returned

### Test 2: Backend API Test
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "React Hooks",
    "days": 5,
    "start_date": "today"
  }'
```

**Expected:** Job created with `job_id`, status "pending" → then "processing" → then "completed"

### Test 3: Get Job Result
```bash
curl "http://localhost:8000/api/learning-path/{job_id}/result"
```

**Expected:** Returns `document_url`, `events_created`, `start_date`, `end_date`

### Test 4: Full Frontend → Backend → N8N Flow
1. Start frontend: `npm run dev` (port 5173)
2. Fill form: Topic, Days, Start Date
3. Submit form
4. Watch polling progress
5. View results with document link

---

## ⏱️ Execution Time Expectations

| Complexity | Duration | Notes |
|-----------|----------|-------|
| 5 days (simple) | 1-2 min | Quick resource lookup |
| 7-10 days (medium) | 2-3 min | More SerpAPI calls |
| 14+ days (large) | 3-5 min | Multiple calendar events |

Time includes:
- SerpAPI research calls
- Google Doc creation & formatting
- Calendar event creation (1 per day)
- Response parsing & return

---

## 🔧 Common Issues & Quick Fixes

| Issue | Solution |
|-------|----------|
| Webhook returns 404 | Workflow must be ACTIVATED (toggle ON) |
| "No Webhook Registered" | Deactivate, save, reactivate workflow |
| 500 error from N8N | Check credentials are properly selected |
| Timeout errors | Reduce days for testing (use 3-5) |
| Google API errors | Reauthorize OAuth2 credentials |
| No response data | Check "Format Response" node output |

---

## 📍 Key Webhook Node Settings

**Trigger Method:** POST
**Trigger Path:** `learning-path-webhook`
**HTTP Method:** POST
**Response Mode:** Wait for Response
**Timeout:** 300 seconds (5 minutes)

---

## 🔗 Integration Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                    React + Vite App (5173)                      │
│   [Form] → Submit → LearningPathForm Component                  │
└─────────────────────┬───────────────────────────────────────────┘
                      │ POST /api/learning-path
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
│                  FastAPI Server (8000)                          │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │ 1. Create Job (status: "pending")                       │  │
│   │ 2. Add Background Task                                  │  │
│   │ 3. Return job_id immediately                            │  │
│   └─────────────────┬───────────────────────────────────────┘  │
│                     │                                           │
│                     ↓ (Background)                              │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │ 4. Update Status: "processing"                          │  │
│   │ 5. Call N8N Webhook                                     │  │
│   │    POST https://jayanth16.app.n8n.cloud/webhook/...    │  │
│   └─────────────────┬───────────────────────────────────────┘  │
└─────────────────────┼───────────────────────────────────────────┘
                      │ POST {topic, days, start_date}
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│                          N8N WORKFLOW                            │
│        (Hosted on jayanth16.app.n8n.cloud)                      │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │ 1. Webhook Trigger (receives POST)                      │  │
│   │ 2. Parse Data (extract topic, days, start_date)         │  │
│   │ 3. AI Agent (research + generate content)               │  │
│   │    - Uses SerpAPI for research                          │  │
│   │ 4. Create Google Doc with content                       │  │
│   │ 5. Create Calendar Events (1 per day)                   │  │
│   │ 6. Format Response JSON                                 │  │
│   │ 7. Respond to Webhook                                   │  │
│   └─────────────────┬───────────────────────────────────────┘  │
└─────────────────────┼───────────────────────────────────────────┘
                      │ Return JSON
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND (CONT)                           │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │ 6. Parse N8N Response                                   │  │
│   │ 7. Store Result (documentUrl, eventsCreated, etc)       │  │
│   │ 8. Update Status: "completed"                           │  │
│   └─────────────────────────────────────────────────────────┘  │
└─────────────────────┬───────────────────────────────────────────┘
                      │ Frontend Polling
                      ↓ (Every 2 seconds)
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (CONT)                          │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │ usePolling Hook:                                        │  │
│   │ - Poll GET /api/learning-path/{job_id} every 2s         │  │
│   │ - When status = "completed":                            │  │
│   │   * Fetch GET /api/learning-path/{job_id}/result        │  │
│   │   * Display ResultDisplay component                     │  │
│   │   * Show Google Doc link + Calendar event count         │  │
│   └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ Current System Status

**Backend:** Running on port 8000 ✅
- API endpoints: POST, GET (status), GET (result)
- Job creation: Working ✅
- Background tasks: Processing ✅
- N8N integration: Attempting to trigger webhook ✅
- Error handling: Active (detects n8n errors) ✅

**N8N Webhook:** Configured but needs workflow activation
- URL: `https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook`
- Status: **Waiting for workflow setup**

**Frontend:** Ready to deploy
- Form validation: Ready ✅
- API client: Ready ✅
- Polling mechanism: Ready ✅
- Result display: Ready ✅

---

## 🎯 Next Immediate Steps

1. **Log into N8N:** `https://jayanth16.app.n8n.cloud`
2. **Create or modify workflow** with webhook trigger
3. **Configure credentials:** Gemini, SerpAPI, Google Docs, Google Calendar
4. **Activate workflow**
5. **Copy production webhook URL**
6. **Test with curl** (see Test 1 above)
7. **Update backend `.env`** if URL differs
8. **Restart backend**
9. **Test full integration**
10. **Deploy frontend**

---

**Status:** System is 95% ready. Only N8N workflow needs to be set up to complete the integration.
