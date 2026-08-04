import os
import uuid
import shutil
from fastapi import APIRouter, Depends, File, UploadFile, Form, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models
from mp4_analyzer import get_mp4_duration

router = APIRouter(prefix="/reels", tags=["reels"])

UPLOAD_DIR = os.path.join("backend", "storage", "media")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Helper to format response reel
def format_reel(reel: models.Post, db: Session):
    like_count = db.query(models.Like).filter(models.Like.post_id == reel.id).count()
    is_liked = db.query(models.Like).filter(models.Like.post_id == reel.id, models.Like.username == "me").first() is not None
    comments = db.query(models.Comment).filter(models.Comment.post_id == reel.id).order_by(models.Comment.created_at.asc()).all()

    return {
        "id": reel.id,
        "post_type": reel.post_type,
        "media_url": reel.media_url,
        "caption": reel.caption,
        "created_at": reel.created_at,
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
async def create_reel(
    caption: str = Form(None),
    media_file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    # 1. Verify file size (100MB limit for reels)
    max_size = 100 * 1024 * 1024  # 100MB
    contents = await media_file.read(max_size + 1)
    if len(contents) > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "FILE_TOO_LARGE", "error_msg": "Video file is too large (maximum 100MB)."}
        )

    # Reset read cursor
    await media_file.seek(0)

    # 2. Verify file format (mp4 only)
    filename = media_file.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    if ext != ".mp4":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "INVALID_FORMAT", "error_msg": "Only MP4 video format is allowed for reels."}
        )

    # 3. Use pure-Python MP4 analyzer to check duration <= 90s
    import io
    stream = io.BytesIO(contents[:len(contents)-1] if len(contents) > max_size else contents)
    duration = get_mp4_duration(stream)

    if duration > 90.0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error_code": "VIDEO_TOO_LONG", "error_msg": f"Video duration is {duration:.1f} seconds, which exceeds the 90-second limit for reels."}
        )

    # 4. Save file locally
    unique_filename = f"{uuid.uuid4()}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, unique_filename)

    # Reset read cursor to write to disk
    await media_file.seek(0)
    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(media_file.file, buffer)

    # Public URL path
    media_url = f"/media/{unique_filename}"

    # 5. Save to DB
    new_reel = models.Post(
        post_type="reel",
        media_url=media_url,
        media_path=dest_path,
        caption=caption
    )
    db.add(new_reel)
    db.commit()
    db.refresh(new_reel)

    return format_reel(new_reel, db)

@router.get("")
def list_reels(db: Session = Depends(get_db)):
    # Returns only reels
    reels = db.query(models.Post).filter(models.Post.post_type == "reel").order_by(models.Post.created_at.desc()).all()
    return [format_reel(r, db) for r in reels]

@router.delete("/{reel_id}")
def delete_reel(reel_id: int, db: Session = Depends(get_db)):
    reel = db.query(models.Post).filter(models.Post.id == reel_id, models.Post.post_type == "reel").first()
    if not reel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error_code": "NOT_FOUND", "error_msg": "Reel not found."}
        )

    # Remove file from disk
    if os.path.exists(reel.media_path):
        try:
            os.remove(reel.media_path)
        except Exception:
            pass

    db.delete(reel)
    db.commit()
    return {"message": "Reel deleted successfully"}
