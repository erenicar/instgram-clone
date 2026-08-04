import os
import uuid
import shutil
from fastapi import APIRouter, Depends, File, UploadFile, Form, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models

router = APIRouter(prefix="/posts", tags=["posts"])

UPLOAD_DIR = os.path.join("backend", "storage", "media")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Helper to format response post
def format_post(post: models.Post, db: Session):
    like_count = db.query(models.Like).filter(models.Like.post_id == post.id).count()
    # check if currently liked by "me"
    is_liked = db.query(models.Like).filter(models.Like.post_id == post.id, models.Like.username == "me").first() is not None
    comments = db.query(models.Comment).filter(models.Comment.post_id == post.id).order_by(models.Comment.created_at.asc()).all()

    return {
        "id": post.id,
        "post_type": post.post_type,
        "media_url": post.media_url,
        "caption": post.caption,
        "created_at": post.created_at,
        "like_count": like_count,
        "is_liked": is_liked,
        "comments": [
            {
                "id": c.id,
                "post_id": c.post_id,
                "username": c.username,
                "content": c.content,
                "created_at": c.created_at
            } for c in comments
        ]
    }

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_post(
    caption: str = Form(None),
    media_file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # 1. Verify file size (10MB limit for posts)
    max_size = 10 * 1024 * 1024  # 10MB
    contents = await media_file.read(max_size + 1)
    if len(contents) > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "FILE_TOO_LARGE", "error_msg": "Image file is too large (maximum 10MB)."}
        )

    # Reset read cursor to write to file
    await media_file.seek(0)

    # 2. Verify file format (jpg, png only for posts)
    filename = media_file.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in [".jpg", ".jpeg", ".png"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "INVALID_FORMAT", "error_msg": "Only JPG and PNG formats are allowed for posts."}
        )

    # 3. Save file locally
    unique_filename = f"{uuid.uuid4()}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, unique_filename)

    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(media_file.file, buffer)

    # Public URL path (served from /media/...)
    media_url = f"/media/{unique_filename}"

    # 4. Save to DB
    new_post = models.Post(
        post_type="post",
        media_url=media_url,
        media_path=dest_path,
        caption=caption
    )
    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    return format_post(new_post, db)

@router.get("")
def list_posts(db: Session = Depends(get_db)):
    # Returns only standard posts
    posts = db.query(models.Post).filter(models.Post.post_type == "post").order_by(models.Post.created_at.desc()).all()
    return [format_post(p, db) for p in posts]

@router.delete("/{post_id}")
def delete_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(models.Post).filter(models.Post.id == post_id, models.Post.post_type == "post").first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Post not found."}
        )

    # Remove file from disk if exists
    if os.path.exists(post.media_path):
        try:
            os.remove(post.media_path)
        except Exception:
            pass

    db.delete(post)
    db.commit()
    return {"message": "Post deleted successfully"}
