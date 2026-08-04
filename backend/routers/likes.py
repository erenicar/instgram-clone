from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/likes", tags=["likes"])

@router.post("/{post_id}")
def toggle_like(post_id: int, db: Session = Depends(get_db)):
    post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Post or Reel not found."}
        )

    existing_like = db.query(models.Like).filter(
        models.Like.post_id == post_id,
        models.Like.username == "me"
    ).first()

    if existing_like:
        db.delete(existing_like)
        db.commit()
        liked = False
    else:
        new_like = models.Like(post_id=post_id, username="me")
        db.add(new_like)
        db.commit()
        liked = True

    like_count = db.query(models.Like).filter(models.Like.post_id == post_id).count()

    return {
        "post_id": post_id,
        "liked": liked,
        "like_count": like_count
    }
