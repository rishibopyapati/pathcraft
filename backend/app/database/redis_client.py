import redis.asyncio as redis
from typing import Optional

class RedisClient:
    _instance: Optional[redis.Redis] = None
    
    @classmethod
    async def get_instance(cls, redis_url: str = "redis://localhost:6379") -> redis.Redis:
        """
        Get or create Redis client instance (singleton).
        """
        if cls._instance is None:
            cls._instance = await redis.from_url(redis_url, decode_responses=True)
        return cls._instance
    
    @classmethod
    async def close(cls):
        """
        Close Redis connection.
        """
        if cls._instance:
            await cls._instance.close()
            cls._instance = None
