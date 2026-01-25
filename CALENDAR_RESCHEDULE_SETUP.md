# Google Calendar Rescheduling Feature

## ✅ What's Implemented

The application now supports **automatic Google Calendar rescheduling** when you miss learning days!

### Features:
1. **Event ID Storage** - Stores Google Calendar event IDs when creating learning paths
2. **Auto-Reschedule** - Automatically detects missed days and updates calendar events
3. **Manual Reschedule** - Specify how many days you missed and reschedule accordingly
4. **Calendar Sync** - Updates Google Calendar events to new dates

---

## 🔧 How It Works

### 1. **When Creating a Learning Path:**
- N8n workflow creates Google Calendar events
- Returns event IDs back to the app
- App stores event IDs in the learning path result
- Future rescheduling uses these IDs to update events

### 2. **When Rescheduling:**
- Backend calculates new dates based on missed days
- Calls Google Calendar API to shift events forward
- Updates both app database AND Google Calendar
- Shows confirmation in UI

---

## 📋 Setup Instructions

### Option 1: Using n8n Webhook (Recommended)

1. **Create a new n8n workflow** for calendar operations
2. **Add Webhook node:**
   - Path: `calendar-operations`
   - Method: POST
3. **Add Switch node** to handle actions:
   - Route 1: `action = "reschedule"`
   - Route 2: `action = "delete"`
4. **For Reschedule route:**
   - Add "Get Google Calendar Events" nodes
   - Add "Update Google Calendar Event" nodes
   - Shift each event by `days_to_shift` parameter
5. **Return response:**
   ```json
   {
     "success": true,
     "updated_count": {{ number_of_updated_events }}
   }
   ```

6. **Update backend .env:**
   ```bash
   N8N_CALENDAR_WEBHOOK_URL=https://jayanth16.app.n8n.cloud/webhook/calendar-operations
   ```

### Option 2: Current Behavior (Fallback)

If webhook is not configured:
- ✅ App dates are still updated
- ✅ Rescheduling still works
- ⚠️ Google Calendar events remain on old dates
- 📌 You'll see message: "Calendar webhook not configured - dates updated in app only"

---

## 🎯 N8n Workflow Requirements

### Required Nodes:
1. **Webhook** - Receive reschedule requests
2. **Function** - Parse event_ids and days_to_shift
3. **Google Calendar (Multiple)** - Update each event
4. **Respond to Webhook** - Return success status

### Input Format:
```json
{
  "action": "reschedule",
  "event_ids": ["event_id_1", "event_id_2", ...],
  "days_to_shift": 5,
  "topic": "Python Programming",
  "original_start_date": "2026-01-25"
}
```

### Expected Output:
```json
{
  "success": true,
  "updated_count": 30
}
```

---

## 🔄 Modified n8n Learning Path Workflow

**UPDATE** your existing workflow to return event IDs:

### Current Response:
```json
{
  "documentUrl": "https://docs.google.com/...",
  "eventsCreated": 30
}
```

### New Response (Required):
```json
{
  "documentUrl": "https://docs.google.com/...",
  "eventsCreated": 30,
  "eventIds": [
    "event_abc123",
    "event_def456",
    "event_ghi789"
  ]
}
```

### How to Get Event IDs in n8n:
1. After "Create Calendar Events" node
2. Add "Extract Data" or "Function" node
3. Map: `{{ $json.id }}` from each event
4. Collect all IDs into array
5. Include in final response

---

## 📝 Backend Configuration

Add to `backend/.env`:
```bash
# Optional: Calendar reschedule webhook
N8N_CALENDAR_WEBHOOK_URL=https://jayanth16.app.n8n.cloud/webhook/calendar-operations
```

---

## ✨ User Experience

### Before (Old Behavior):
- Reschedule → Only app dates updated
- Google Calendar still shows old schedule
- Manual deletion/update required

### After (New Behavior):
- Reschedule → App AND Google Calendar updated
- Events automatically shift to new dates
- Success message shows: "30 calendar events updated!"

---

## 🧪 Testing

1. **Create a learning path** (ensure event IDs are stored)
2. **Wait a few days** or manually test
3. **Click Auto-Reschedule**
4. **Check response** for calendar update confirmation
5. **Verify Google Calendar** - events should be on new dates

---

## 🐛 Troubleshooting

### "Calendar webhook not configured"
- Add `N8N_CALENDAR_WEBHOOK_URL` to backend .env
- Restart backend server

### "Failed to update calendar events"
- Check n8n webhook is active
- Verify Google Calendar credentials in n8n
- Check event IDs are being stored correctly

### Event IDs not stored
- Update n8n workflow to return `eventIds` array
- Check n8n_service.py is parsing event_ids correctly

---

## 📊 Code Files Modified

1. `backend/app/models/learning_path.py` - Added `event_ids` field
2. `backend/app/services/n8n_service.py` - Parse event IDs from response
3. `backend/app/services/google_calendar_service.py` - NEW file for calendar operations
4. `backend/app/routers/learning_path.py` - Updated reschedule endpoints
5. `frontend/src/components/ResultDisplay.jsx` - Show calendar update status

---

## 🚀 Next Steps

1. ✅ Code is ready and deployed
2. 📝 Update n8n workflow to return event IDs
3. 🔗 Create calendar operations webhook (optional)
4. ⚙️ Add webhook URL to .env (optional)
5. 🧪 Test rescheduling with real calendar events

**Ready to use!** The app will work with or without the calendar webhook. With webhook = full sync. Without = app-only updates.
