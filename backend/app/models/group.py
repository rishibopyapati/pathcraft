from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class GroupMember(BaseModel):
    user_id: str
    email: str
    role: str = "member"  # member, moderator, admin
    joined_at: datetime = Field(default_factory=datetime.utcnow)


class GroupCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=100)
    description: str = Field(..., min_length=10, max_length=500)
    topic: str = Field(..., min_length=2, max_length=100)
    is_public: bool = True
    max_members: int = Field(default=50, ge=2, le=100)
    group_id: Optional[str] = None  # Optional group ID to link learning path


class GroupUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    topic: Optional[str] = None
    is_public: Optional[bool] = None
    max_members: Optional[int] = None


class Group(BaseModel):
    id: str
    name: str
    description: str
    topic: str
    is_public: bool
    max_members: int
    created_by: str
    created_at: datetime
    members: List[GroupMember] = []
    member_count: int = 0
    learning_paths: List[str] = []  # List of shared learning path IDs
    join_code: str  # Unique code to join the group


class GroupMessage(BaseModel):
    user_id: str
    user_email: str
    message: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class GroupMessageCreate(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)


class GroupJoinRequest(BaseModel):
    message: Optional[str] = None
