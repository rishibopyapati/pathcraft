from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import learning_path, health, auth, groups
from app.config import settings
from app.database.mongodb import mongodb
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to MongoDB
    await mongodb.connect_db()
    yield
    # Shutdown: Close MongoDB connection
    await mongodb.close_db()

app = FastAPI(
    title="Learning Path Generator API",
    description="API for generating personalized learning paths",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware - Allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(auth.router, prefix="/api", tags=["Auth"])
app.include_router(learning_path.router, prefix="/api", tags=["Learning Path"])
app.include_router(groups.router, prefix="/api", tags=["Groups"])
