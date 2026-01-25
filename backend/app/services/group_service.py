from typing import List, Optional
from datetime import datetime
import uuid
import random
import string

from app.database.mongodb import mongodb
from app.models.group import Group, GroupMember, GroupMessage


class GroupService:
    def __init__(self):
        self._groups_collection = None
        self._messages_collection = None
    
    @property
    def groups_collection(self):
        if self._groups_collection is None:
            self._groups_collection = mongodb.get_collection("groups")
        return self._groups_collection
    
    @property
    def messages_collection(self):
        if self._messages_collection is None:
            self._messages_collection = mongodb.get_collection("group_messages")
        return self._messages_collection
    
    async def create_group(self, group_data: dict, creator_id: str, creator_email: str) -> dict:
        """Create a new study group"""
        group_id = str(uuid.uuid4())
        
        # Generate unique 6-character join code
        join_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        # Ensure uniqueness
        while await self.groups_collection.find_one({"join_code": join_code}):
            join_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
        
        # Create the creator as first member with admin role
        creator_member = {
            "user_id": creator_id,
            "email": creator_email,
            "role": "admin",
            "joined_at": datetime.utcnow()
        }
        
        group = {
            "_id": group_id,
            "name": group_data["name"],
            "description": group_data["description"],
            "topic": group_data["topic"],
            "is_public": group_data.get("is_public", True),
            "max_members": group_data.get("max_members", 50),
            "created_by": creator_id,
            "created_at": datetime.utcnow(),
            "members": [creator_member],
            "member_count": 1,
            "learning_paths": [],
            "join_code": join_code
        }
        
        await self.groups_collection.insert_one(group)
        return group
    
    async def get_group(self, group_id: str) -> Optional[dict]:
        """Get a group by ID"""
        return await self.groups_collection.find_one({"_id": group_id})
    
    async def list_public_groups(self, skip: int = 0, limit: int = 20) -> List[dict]:
        """List all public groups"""
        cursor = self.groups_collection.find({"is_public": True}).skip(skip).limit(limit)
        return await cursor.to_list(length=limit)
    
    async def search_groups(self, query: str, skip: int = 0, limit: int = 20) -> List[dict]:
        """Search groups by name or topic"""
        search_filter = {
            "is_public": True,
            "$or": [
                {"name": {"$regex": query, "$options": "i"}},
                {"topic": {"$regex": query, "$options": "i"}},
                {"description": {"$regex": query, "$options": "i"}}
            ]
        }
        cursor = self.groups_collection.find(search_filter).skip(skip).limit(limit)
        return await cursor.to_list(length=limit)
    
    async def get_user_groups(self, user_id: str) -> List[dict]:
        """Get all groups a user is a member of"""
        cursor = self.groups_collection.find({"members.user_id": user_id})
        return await cursor.to_list(length=None)
    
    async def join_group(self, group_id: str, user_id: str, user_email: str) -> bool:
        """Join a study group"""
        group = await self.get_group(group_id)
        
        if not group:
            return False
        
        # Check if already a member
        if any(m["user_id"] == user_id for m in group.get("members", [])):
            return False
        
        # Check if group is full
        if group.get("member_count", 0) >= group.get("max_members", 50):
            return False
        
        # Add member
        new_member = {
            "user_id": user_id,
            "email": user_email,
            "role": "member",
            "joined_at": datetime.utcnow()
        }
        
        result = await self.groups_collection.update_one(
            {"_id": group_id},
            {
                "$push": {"members": new_member},
                "$inc": {"member_count": 1}
            }
        )
        
        return result.modified_count > 0
    
    async def leave_group(self, group_id: str, user_id: str) -> bool:
        """Leave a study group"""
        group = await self.get_group(group_id)
        
        if not group:
            return False
        
        # Cannot leave if you're the only admin
        admins = [m for m in group.get("members", []) if m["role"] == "admin"]
        if len(admins) == 1 and admins[0]["user_id"] == user_id:
            # Need to transfer admin or delete group
            if group.get("member_count", 0) > 1:
                return False  # Transfer admin first
        
        result = await self.groups_collection.update_one(
            {"_id": group_id},
            {
                "$pull": {"members": {"user_id": user_id}},
                "$inc": {"member_count": -1}
            }
        )
        
        return result.modified_count > 0
    
    async def update_group(self, group_id: str, updates: dict) -> bool:
        """Update group details"""
        # Remove None values
        updates = {k: v for k, v in updates.items() if v is not None}
        
        if not updates:
            return False
        
        result = await self.groups_collection.update_one(
            {"_id": group_id},
            {"$set": updates}
        )
        
        return result.modified_count > 0
    
    async def delete_group(self, group_id: str) -> bool:
        """Delete a group"""
        result = await self.groups_collection.delete_one({"_id": group_id})
        # Also delete all messages
        await self.messages_collection.delete_many({"group_id": group_id})
        return result.deleted_count > 0
    
    async def add_message(self, group_id: str, user_id: str, user_email: str, message: str) -> dict:
        """Add a message to group discussion"""
        message_doc = {
            "_id": str(uuid.uuid4()),
            "group_id": group_id,
            "user_id": user_id,
            "user_email": user_email,
            "message": message,
            "timestamp": datetime.utcnow()
        }
        
        await self.messages_collection.insert_one(message_doc)
        return message_doc
    
    async def get_messages(self, group_id: str, skip: int = 0, limit: int = 50) -> List[dict]:
        """Get messages from a group"""
        cursor = self.messages_collection.find(
            {"group_id": group_id}
        ).sort("timestamp", -1).skip(skip).limit(limit)
        
        messages = await cursor.to_list(length=limit)
        return list(reversed(messages))  # Return in chronological order
    
    async def share_learning_path(self, group_id: str, learning_path_id: str) -> bool:
        """Share a learning path with the group"""
        result = await self.groups_collection.update_one(
            {"_id": group_id},
            {"$addToSet": {"learning_paths": learning_path_id}}
        )
        return result.modified_count > 0
    
    async def is_member(self, group_id: str, user_id: str) -> bool:
        """Check if user is a member of the group"""
        group = await self.groups_collection.find_one(
            {"_id": group_id, "members.user_id": user_id}
        )
        return group is not None
    
    async def join_by_code(self, join_code: str, user_id: str, user_email: str) -> dict:
        """Join a group using its join code"""
        # Find group by join code
        group = await self.groups_collection.find_one({"join_code": join_code.upper()})
        
        if not group:
            raise ValueError("Invalid join code")
        
        # Check if already a member
        is_already_member = any(m["user_id"] == user_id for m in group.get("members", []))
        if is_already_member:
            raise ValueError("You are already a member of this group")
        
        # Check if group is full
        if group.get("member_count", 0) >= group.get("max_members", 50):
            raise ValueError("Group is full")
        
        # Add user as member
        new_member = {
            "user_id": user_id,
            "email": user_email,
            "role": "member",
            "joined_at": datetime.utcnow()
        }
        
        await self.groups_collection.update_one(
            {"_id": group["_id"]},
            {
                "$push": {"members": new_member},
                "$inc": {"member_count": 1}
            }
        )
        
        # Get updated group
        updated_group = await self.groups_collection.find_one({"_id": group["_id"]})
        return updated_group


group_service = GroupService()
