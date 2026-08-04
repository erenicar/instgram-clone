from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/comments", tags=["comments"])

class CommentCreate(BaseModel):
    post_id: int
    content: str
    username: str = "me"

@router.post("", status_code=status.HTTP_201_CREATED)
def create_comment(payload: CommentCreate, db: Session = Depends(get_db)):
    post = db.query(models.Post).filter(models.Post.id == payload.post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Post or Reel not found."}
        )

    if not payload.content.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "EMPTY_CONTENT", "error_msg": "Comment content cannot be empty."}
        )

    new_comment = models.Comment(
        post_id=payload.post_id,
        username=payload.username,
        content=payload.content
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    return {
        "id": new_comment.id,
        "post_id": new_comment.post_id,
        "username": new_comment.username,
        "content": new_comment.content,
        "created_at": new_comment.created_at
    }

@router.get("/{post_id}")
def list_comments(post_id: int, db: Session = Depends(get_db)):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Post or Reel not found."}
        )

    comments = db.query(models.Comment).filter(models.Comment.post_id == post_id).order_by(models.Comment.created_at.asc()).all()
    return [
        {
            "id": c.id,
            "post_id": c.post_id,
            "username": c.username,
            "content": c.content,
            "created_at": c.created_at
        } for c in comments
    ]

@router.delete("/{comment_id}")
def delete_comment(comment_id: int, db: Session = Depends(get_db)):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Comment not found."}
        )

    db.delete(comment)
    db.commit()
    return {"message": "Comment deleted successfully"}
