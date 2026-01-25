# N8N Configuration Directory

This directory contains n8n workflow configurations and credentials templates.

## Setup Instructions

1. **Environment Variables**
   - Copy `credentials.json.example` to `credentials.json`
   - Fill in your actual API keys and credentials

2. **Workflow Configuration**
   - Place your exported n8n workflows in `workflows/` directory
   - Ensure webhook triggers are properly configured

3. **Required Modifications for Your Workflow**

   Your existing n8n workflow needs the following changes:

   ### Input (Webhook Trigger)
   - Replace Chat Trigger with **Webhook Trigger**
   - Accept POST requests
   - Expected payload:
     ```json
     {
       "topic": "string",
       "days": number,
       "startDate": "YYYY-MM-DD"
     }
     ```

   ### Output (Return Response)
   - Return structured JSON response:
     ```json
     {
       "success": true,
       "documentUrl": "https://example.com/path/to/document.pdf",
       "eventsCreated": 7,
       "startDate": "2026-01-25",
       "endDate": "2026-01-31"
     }
     ```

## N8N Integration with Backend

The FastAPI backend triggers your n8n workflow via webhook:

1. User submits learning path request via frontend
2. Backend creates a job ID and stores status in Redis
3. Backend sends webhook request to n8n with topic, days, startDate
4. N8n workflow processes the request and returns results
5. Backend stores results and updates job status
6. Frontend polls for status updates and displays results

## Webhook URL Configuration

Set the correct webhook URL in your `.env` file:

```env
N8N_WEBHOOK_URL=http://localhost:5678/webhook/your-webhook-id
```

To find your webhook ID:
1. Open n8n UI
2. Go to your workflow
3. Click on the Webhook trigger node
4. Copy the full webhook URL
5. Extract the ID from the URL path

## Testing the Workflow

Use `curl` or Postman to test your webhook:

```bash
curl -X POST http://localhost:5678/webhook/your-webhook-id \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "Machine Learning",
    "days": 30,
    "startDate": "2026-01-25"
  }'
```

Expected response:
```json
{
  "success": true,
  "documentUrl": "https://example.com/learning-path.pdf",
  "eventsCreated": 7,
  "startDate": "2026-01-25",
  "endDate": "2026-01-31"
}
```

## Security Notes

- Never commit actual credentials to git
- Use environment variables for sensitive data
- Keep `credentials.json` in `.gitignore`
- Rotate API keys regularly
