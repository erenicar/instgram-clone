import os
import sys
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

# Ensure the backend directory is in the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import engine, Base
from routers import posts, reels, likes, comments, follows

# Create database tables if they do not exist (fallback check)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="InstaLocal API", version="1.0")

# Setup CORS so that our React Frontend running on another port (e.g., 5173 or 3000) can access it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Open to localhost frontend dev environments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create storage directory for media files if it does not exist
MEDIA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "storage", "media")
os.makedirs(MEDIA_DIR, exist_ok=True)

# Mount media directory so files in backend/storage/media/ can be served on /media/
app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")

# Include Routers
app.include_router(posts.router)
app.include_router(reels.router)
app.include_router(likes.router)
app.include_router(comments.router)
app.include_router(follows.router)

@app.get("/health")
def health_check():
    return {"status": "ok", "app": "InstaLocal Backend"}
