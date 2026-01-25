from fastapi import APIRouter, HTTPException, Depends, Query
from typing import List

from app.models.group import (
    GroupCreate,
    GroupUpdate,
    Group,
    GroupMessageCreate,
    GroupMessage
)
from app.services.group_service import group_service
from app.dependencies import get_current_user

router = APIRouter(prefix="/groups", tags=["Groups"])


@router.post("", response_model=Group)
async def create_group(
    group_data: GroupCreate,
    current_user=Depends(get_current_user)
):
    """Create a new study group"""
    group = await group_service.create_group(
        group_data.dict(),
        current_user["_id"],
        current_user["email"]
    )
    
    # Convert MongoDB doc to response model
    group["id"] = group.pop("_id")
    return group


@router.get("", response_model=List[Group])
async def list_groups(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: str = Query(None)
):
    """List public study groups"""
    if search:
        groups = await group_service.search_groups(search, skip, limit)
    else:
        groups = await group_service.list_public_groups(skip, limit)
    
    # Convert MongoDB docs to response models
    for group in groups:
        group["id"] = group.pop("_id")
    
    return groups


@router.get("/my-groups", response_model=List[Group])
async def get_my_groups(current_user=Depends(get_current_user)):
    """Get all groups the current user is a member of"""
    groups = await group_service.get_user_groups(current_user["_id"])
    
    for group in groups:
        group["id"] = group.pop("_id")
    
    return groups


@router.get("/{group_id}", response_model=Group)
async def get_group(group_id: str):
    """Get details of a specific group"""
    group = await group_service.get_group(group_id)
    
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    group["id"] = group.pop("_id")
    return group


@router.post("/{group_id}/join")
async def join_group(
    group_id: str,
    current_user=Depends(get_current_user)
):
    """Join a study group"""
    success = await group_service.join_group(
        group_id,
        current_user["_id"],
        current_user["email"]
    )
    
    if not success:
        raise HTTPException(
            status_code=400,
            detail="Cannot join group (already a member, group full, or group not found)"
        )
    
    return {"message": "Successfully joined the group"}


@router.post("/{group_id}/leave")
async def leave_group(
    group_id: str,
    current_user=Depends(get_current_user)
):
    """Leave a study group"""
    success = await group_service.leave_group(group_id, current_user["_id"])
    
    if not success:
        raise HTTPException(
            status_code=400,
            detail="Cannot leave group (not a member, or need to transfer admin role)"
        )
    
    return {"message": "Successfully left the group"}


@router.patch("/{group_id}", response_model=Group)
async def update_group(
    group_id: str,
    updates: GroupUpdate,
    current_user=Depends(get_current_user)
):
    """Update group details (admin only)"""
    group = await group_service.get_group(group_id)
    
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    # Check if user is admin
    user_member = next(
        (m for m in group.get("members", []) if m["user_id"] == current_user["_id"]),
        None
    )
    
    if not user_member or user_member["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can update group")
    
    success = await group_service.update_group(group_id, updates.dict(exclude_none=True))
    
    if not success:
        raise HTTPException(status_code=400, detail="Failed to update group")
    
    updated_group = await group_service.get_group(group_id)
    updated_group["id"] = updated_group.pop("_id")
    return updated_group


@router.delete("/{group_id}")
async def delete_group(
    group_id: str,
    current_user=Depends(get_current_user)
):
    """Delete a group (creator only)"""
    group = await group_service.get_group(group_id)
    
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    
    if group["created_by"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Only the creator can delete the group")
    
    success = await group_service.delete_group(group_id)
    
    if not success:
        raise HTTPException(status_code=400, detail="Failed to delete group")
    
    return {"message": "Group successfully deleted"}


@router.post("/{group_id}/messages", response_model=GroupMessage)
async def send_message(
    group_id: str,
    message_data: GroupMessageCreate,
    current_user=Depends(get_current_user)
):
    """Send a message to the group"""
    # Check if user is a member
    is_member = await group_service.is_member(group_id, current_user["_id"])
    
    if not is_member:
        raise HTTPException(status_code=403, detail="You must be a member to send messages")
    
    message = await group_service.add_message(
        group_id,
        current_user["_id"],
        current_user["email"],
        message_data.message
    )
    
    return message


@router.get("/{group_id}/messages", response_model=List[GroupMessage])
async def get_messages(
    group_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user=Depends(get_current_user)
):
    """Get messages from a group"""
    # Check if user is a member
    is_member = await group_service.is_member(group_id, current_user["_id"])
    
    if not is_member:
        raise HTTPException(status_code=403, detail="You must be a member to view messages")
    
    messages = await group_service.get_messages(group_id, skip, limit)
    return messages


@router.post("/{group_id}/share-path/{learning_path_id}")
async def share_learning_path(
    group_id: str,
    learning_path_id: str,
    current_user=Depends(get_current_user)
):
    """Share a learning path with the group"""
    is_member = await group_service.is_member(group_id, current_user["_id"])
    
    if not is_member:
        raise HTTPException(status_code=403, detail="You must be a member to share learning paths")
    
    success = await group_service.share_learning_path(group_id, learning_path_id)
    
    if not success:
        raise HTTPException(status_code=400, detail="Failed to share learning path")
    
    return {"message": "Learning path shared with the group"}


@router.post("/join-by-code")
async def join_group_by_code(
    join_code: str = Query(..., description="The group's join code"),
    current_user=Depends(get_current_user)
):
    """Join a group using its join code"""
    try:
        group = await group_service.join_by_code(
            join_code,
            current_user["_id"],
            current_user["email"]
        )
        
        group["id"] = group.pop("_id")
        return {"message": "Successfully joined the group", "group": group}
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

