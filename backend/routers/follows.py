from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/follows", tags=["follows"])

class FollowToggle(BaseModel):
    username: str

@router.post("")
def toggle_follow(payload: FollowToggle, db: Session = Depends(get_db)):
    if payload.username == "me":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "SELF_FOLLOW_FORBIDDEN", "error_msg": "You cannot follow yourself."}
        )

    existing_follow = db.query(models.Follow).filter(
        models.Follow.username == payload.username
    ).first()

    if existing_follow:
        db.delete(existing_follow)
        db.commit()
        is_following = False
    else:
        new_follow = models.Follow(username=payload.username, is_following=1)
        db.add(new_follow)
        db.commit()
        is_following = True

    return {
        "username": payload.username,
        "is_following": is_following
    }

@router.get("")
def list_follows(db: Session = Depends(get_db)):
    follows = db.query(models.Follow).all()
    return {
        "following_count": len(follows),
        "following_list": [f.username for f in follows]
    }
