# N8N & Backend Testing Commands

## Current Status
- ✅ Backend running on `http://localhost:8000`
- ✅ N8N instance available at `https://jayanth16.app.n8n.cloud`
- ⏳ Webhook needs to be activated in n8n

---

## Phase 1: N8N Webhook Testing (After Activation)

### Test Direct N8N Webhook
Once your workflow is activated, the webhook will be at:
```bash
https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook
```

**Test Command:**
```bash
curl -X POST "https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "React Hooks",
    "days": 5,
    "start_date": "today"
  }'
```

**Expected Response:**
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

---

## Phase 2: Backend Health Check

### Check Backend is Running
```bash
curl http://localhost:8000/api/health | jq .
```

**Expected:**
```json
{
  "status": "healthy",
  "service": "Learning Path Generator API"
}
```

---

## Phase 3: Backend API Testing

### Test 1: Create Learning Path Job
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "React Hooks",
    "days": 5,
    "start_date": "today"
  }' | jq .
```

**Expected:**
```json
{
  "job_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "status": "pending",
  "message": "Learning path generation started"
}
```

**Save the `job_id` for next tests!**

---

### Test 2: Check Job Status (Immediate)
Replace `JOB_ID` with the id from Test 1:
```bash
curl "http://localhost:8000/api/learning-path/JOB_ID" | jq .
```

**Expected (will change over time):**
```json
{
  "job_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  "status": "processing",
  "progress": 25,
  "created_at": "2026-01-24T15:00:00.000000",
  "updated_at": "2026-01-24T15:00:05.000000",
  "error": null
}
```

---

### Test 3: Poll Job Status Every 2 Seconds
This simulates what the frontend does:
```bash
# Run in a loop to watch status change
for i in {1..30}; do
  echo "=== Check #$i ==="
  curl -s "http://localhost:8000/api/learning-path/JOB_ID" | jq '.status, .progress'
  sleep 2
done
```

Watch for status progression:
- "pending" → "processing" → "completed" or "failed"

---

### Test 4: Get Job Result (After Completion)
```bash
curl "http://localhost:8000/api/learning-path/JOB_ID/result" | jq .
```

**Expected (only available when status = "completed"):**
```json
{
  "success": true,
  "document_url": "https://docs.google.com/document/d/...",
  "events_created": 5,
  "start_date": "2026-01-24",
  "end_date": "2026-01-28",
  "topic": "React Hooks",
  "days": 5
}
```

---

## Phase 4: Complete Integration Test Sequence

### Step 1: Start Backend (if not running)
```bash
cd /Users/jayanthk/Documents/proswam/backend
PYTHONPATH=/Users/jayanthk/Documents/proswam/backend \
nohup /Users/jayanthk/Documents/proswam/backend/venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 > /tmp/backend.log 2>&1 &
sleep 2
```

### Step 2: Verify Backend Health
```bash
curl -s http://localhost:8000/api/health | jq .
```

### Step 3: Create Job
```bash
RESPONSE=$(curl -s -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Docker Containerization",
    "days": 7,
    "start_date": "tomorrow"
  }')

echo "Response:"
echo "$RESPONSE" | jq .

# Extract job_id
JOB_ID=$(echo "$RESPONSE" | jq -r '.job_id')
echo "Job ID: $JOB_ID"
```

### Step 4: Monitor Job (Script)
```bash
#!/bin/bash
JOB_ID=$1

if [ -z "$JOB_ID" ]; then
  echo "Usage: $0 <job_id>"
  exit 1
fi

echo "Monitoring job: $JOB_ID"
echo "Check interval: 2 seconds"
echo "---"

while true; do
  STATUS=$(curl -s "http://localhost:8000/api/learning-path/$JOB_ID" | jq -r '.status')
  PROGRESS=$(curl -s "http://localhost:8000/api/learning-path/$JOB_ID" | jq '.progress')
  
  echo "$(date '+%H:%M:%S') | Status: $STATUS | Progress: $PROGRESS%"
  
  if [ "$STATUS" == "completed" ] || [ "$STATUS" == "failed" ]; then
    echo "---"
    echo "Job finished with status: $STATUS"
    
    if [ "$STATUS" == "completed" ]; then
      echo ""
      echo "Final Result:"
      curl -s "http://localhost:8000/api/learning-path/$JOB_ID/result" | jq .
    fi
    break
  fi
  
  sleep 2
done
```

Save as `monitor_job.sh` and run:
```bash
chmod +x monitor_job.sh
./monitor_job.sh your_job_id_here
```

---

## Phase 5: Testing Different Input Variations

### Test with Minimal Payload
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Python",
    "days": 3
  }' | jq .
```

### Test with Future Date
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Machine Learning",
    "days": 10,
    "start_date": "2026-02-01"
  }' | jq .
```

### Test with "next Monday"
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Full Stack Development",
    "days": 21,
    "start_date": "next Monday"
  }' | jq .
```

### Test Validation - Invalid Topic (too short)
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "AI",
    "days": 5
  }' | jq .
```

**Expected Error:**
```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": ["body", "topic"],
      "msg": "String should have at least 3 characters",
      "input": "AI"
    }
  ]
}
```

### Test Validation - Invalid Days (too many)
```bash
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Python Programming",
    "days": 100
  }' | jq .
```

**Expected Error:**
```json
{
  "detail": [
    {
      "type": "less_than_equal",
      "loc": ["body", "days"],
      "msg": "Input should be less than or equal to 90",
      "input": 100
    }
  ]
}
```

---

## Debugging Commands

### Check Backend Logs
```bash
tail -f /tmp/backend.log
```

### Check if Backend is Running
```bash
ps aux | grep uvicorn | grep -v grep
```

### Check Port Usage
```bash
lsof -i :8000
```

### Kill Running Backend (if stuck)
```bash
pkill -f "uvicorn app.main"
```

### Check N8N Webhook Status
```bash
curl -I "https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook"
```

---

## Environment Variables Required

**Backend `.env`:**
```
N8N_WEBHOOK_URL=https://jayanth16.app.n8n.cloud/webhook/learning-path-webhook
N8N_API_KEY=
REDIS_URL=redis://localhost:6379
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]
API_PORT=8000
```

---

## Success Indicators

✅ **Backend Test Passing**
- Health check returns `{"status": "healthy"}`
- POST /api/learning-path returns `job_id` and `status: pending`
- GET /api/learning-path/{job_id} returns job status
- Job status updates: pending → processing → completed

✅ **N8N Integration Passing**
- Backend successfully calls N8N webhook
- N8N webhook returns proper JSON response
- Backend parses response and stores result
- Frontend receives and displays result

✅ **Full System Passing**
- Form submission triggers job creation
- Polling shows progress
- Results display with document link
- Calendar events created

---

## Quick Command Reference

```bash
# Start backend
cd /Users/jayanthk/Documents/proswam/backend
PYTHONPATH=/Users/jayanthk/Documents/proswam/backend \
/Users/jayanthk/Documents/proswam/backend/venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Health check
curl http://localhost:8000/api/health | jq .

# Create job
curl -X POST "http://localhost:8000/api/learning-path" \
  -H "Content-Type: application/json" \
  -d '{"topic":"React",  "days":5,"start_date":"today"}' | jq .

# Check status
curl "http://localhost:8000/api/learning-path/{JOB_ID}" | jq .

# Get result
curl "http://localhost:8000/api/learning-path/{JOB_ID}/result" | jq .
```

---

**Status:** All backend infrastructure is ready. Awaiting N8N workflow activation.
