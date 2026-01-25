# Backend Deployment Guide

## Prerequisites

```bash
python -m pip install --upgrade pip
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

## Development

```bash
python -m uvicorn app.main:app --reload
```

Server will be available at `http://localhost:8000`

## Production Deployment

### Using Gunicorn + Uvicorn

```bash
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Using Docker

```bash
docker build -t learning-path-backend .
docker run -p 8000:8000 --env-file .env learning-path-backend
```

### Using Docker Compose

```bash
docker-compose up -d
```

## Database Setup

If using PostgreSQL instead of Redis:

```bash
pip install sqlalchemy psycopg2-binary
# Update app/database/models.py for SQLAlchemy models
# Configure DATABASE_URL in .env
```

## Testing

```bash
pip install pytest pytest-asyncio
pytest
```

## Logging

Configure logging in `app/main.py` for production:

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

## Environment Variables

All required environment variables must be set in `.env`:

```env
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/id
N8N_API_KEY=your_api_key
REDIS_URL=redis://redis:6379
CORS_ORIGINS=https://frontend.example.com
API_PORT=8000
DEBUG=false
```

## Monitoring

For production, consider adding:
- Application Performance Monitoring (APM)
- Health check endpoints
- Structured logging
- Error tracking (Sentry)

## API Documentation

Once running, API documentation is available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
