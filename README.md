# Learning Path Generator - Full Stack Project

A full-stack application that generates customized learning paths using n8n workflows, FastAPI backend, and React frontend.

## Project Structure

```
learning-path-generator/
├── frontend/                 # React application
├── backend/                  # FastAPI application
├── n8n/                     # n8n workflow configurations
├── docker-compose.yml       # Docker containerization
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 16+ (for frontend)
- Python 3.9+ (for backend)
- Docker & Docker Compose (optional)
- n8n instance running

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd learning-path-generator
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

3. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   cp .env.example .env
   python -m uvicorn app.main:app --reload
   ```

4. **n8n Configuration**
   - Set up your n8n workflow
   - Configure webhook triggers
   - Add credentials to n8n

## API Documentation

### Create Learning Path
```
POST /api/learning-path
Content-Type: application/json

{
  "topic": "Machine Learning",
  "days": 30,
  "startDate": "2026-01-25"
}

Response:
{
  "jobId": "uuid-string",
  "status": "pending"
}
```

### Check Job Status
```
GET /api/learning-path/{jobId}

Response:
{
  "status": "pending|processing|completed|failed",
  "progress": 45
}
```

### Get Results
```
GET /api/learning-path/{jobId}/result

Response:
{
  "documentUrl": "...",
  "calendarEvents": 7,
  "startDate": "2026-01-25",
  "endDate": "2026-01-31"
}
```

## Environment Variables

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws
```

### Backend (.env)
```env
N8N_WEBHOOK_URL=http://localhost:5678/webhook/your-webhook-id
N8N_API_KEY=your_n8n_api_key
REDIS_URL=redis://localhost:6379
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
API_PORT=8000
```

## Tech Stack

### Frontend
- React 18
- Vite
- TailwindCSS
- Axios
- React Hook Form
- Date-fns

### Backend
- FastAPI
- Pydantic
- httpx
- Redis (optional)
- python-dotenv

### Infrastructure
- n8n (workflow automation)
- Docker & Docker Compose
- Redis (optional job queue)

## Development

### Frontend Scripts
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Backend Commands
```bash
uvicorn app.main:app --reload  # Run development server
pytest                         # Run tests
black .                        # Format code
```

## Project Features

- ✅ Custom learning path generation
- ✅ Date-based scheduling
- ✅ Job status tracking
- ✅ Document generation
- ✅ Calendar event integration
- ✅ Real-time progress updates (WebSocket ready)
- ✅ Error handling and validation
- ✅ Docker containerization

## Contributing

1. Create a feature branch
2. Make your changes
3. Submit a pull request

## License

MIT
