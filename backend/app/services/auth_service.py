from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import hashlib
import uuid

from app.config import settings
from app.database.mongodb import mongodb


def get_password_hash(password: str) -> str:
    """Simple hash using sha256"""
    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hashed version"""
    return get_password_hash(plain_password) == hashed_password


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


async def get_user_by_email(email: str) -> Optional[dict]:
    """Get user by email from MongoDB"""
    users_collection = mongodb.get_collection("users")
    user = await users_collection.find_one({"email": email.lower()})
    return user


async def create_user(email: str, password: str) -> dict:
    """Create a new user in MongoDB"""
    users_collection = mongodb.get_collection("users")
    
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": email.lower()})
    if existing_user:
        raise ValueError("Email already registered")
    
    user = {
        "_id": str(uuid.uuid4()),
        "email": email.lower(),
        "hashed_password": get_password_hash(password),
        "created_at": datetime.utcnow(),
    }
    
    await users_collection.insert_one(user)
    return user


async def authenticate_user(email: str, password: str) -> Optional[dict]:
    """Authenticate user with email and password"""
    user = await get_user_by_email(email.lower())
    if not user or not verify_password(password, user["hashed_password"]):
        return None
    return user


def decode_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None
