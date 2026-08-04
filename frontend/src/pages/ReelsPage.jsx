import React, { useRef, useState, useEffect } from 'react';
import { useApi, API_BASE_URL } from '../ApiContext';
import { Heart, MessageCircle, Volume2, VolumeX, Trash2, CheckCircle2 } from 'lucide-react';

const ReelPlayer = ({ reel, active }) => {
  const { toggleLike, addComment, deleteReel } = useApi();
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      if (active) {
        videoRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
    }
  }, [active]);

  const handleVideoClick = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play().then(() => setPlaying(true));
    }
  };

  const handleMuteToggle = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !muted;
    setMuted(!muted);
  };

  const handleLike = (e) => {
    e.stopPropagation();
    toggleLike(reel.id, 'reel');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(reel.id, commentText, 'reel');
    setCommentText('');
  };

  return (
    <div className="w-full max-w-[400px] h-[calc(100vh-140px)] md:h-[calc(100vh-80px)] bg-black rounded-2xl relative shadow-2xl flex items-center justify-center overflow-hidden shrink-0 group select-none">

      <video
        ref={videoRef}
        src={`${API_BASE_URL}${reel.media_url}`}
        loop
        muted={muted}
        playsInline
        onClick={handleVideoClick}
        className="w-full h-full object-cover cursor-pointer"
      />

      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer" onClick={handleVideoClick}>
          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-xl font-bold">
            ▶
          </div>
        </div>
      )}

      <button
        onClick={handleMuteToggle}
        className="absolute top-4 right-4 bg-black/40 backdrop-blur-sm text-white p-2.5 rounded-full hover:bg-black/60 transition-colors z-20"
      >
        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>

      <button
        onClick={() => deleteReel(reel.id)}
        className="absolute top-4 left-4 bg-black/40 backdrop-blur-sm text-red-400 p-2.5 rounded-full hover:bg-red-600 hover:text-white transition-colors z-20"
        title="Delete Reel"
      >
        <Trash2 size={18} />
      </button>

      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5 z-20 text-white">
        <button onClick={handleLike} className="flex flex-col items-center gap-1 group/btn active:scale-95 transition-transform">
          <div className={`p-3 rounded-full backdrop-blur-md transition-colors ${reel.is_liked ? 'bg-red-500 text-white' : 'bg-black/40 group-hover/btn:bg-black/60'}`}>
            <Heart size={20} className={reel.is_liked ? 'fill-current' : ''} />
          </div>
          <span className="text-xs font-bold text-shadow">{reel.like_count}</span>
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); setShowComments(!showComments); }}
          className="flex flex-col items-center gap-1 group/btn active:scale-95 transition-transform"
        >
          <div className={`p-3 rounded-full backdrop-blur-md transition-colors ${showComments ? 'bg-purple-600 text-white' : 'bg-black/40 group-hover/btn:bg-black/60'}`}>
            <MessageCircle size={20} />
          </div>
          <span className="text-xs font-bold text-shadow">{reel.comments?.length || 0}</span>
        </button>
      </div>

      <div className="absolute left-4 right-16 bottom-4 z-20 text-white flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-bold text-xs text-black border border-white">
            me
          </div>
          <div className="flex items-center gap-1 font-bold text-sm text-shadow">
            me
            <CheckCircle2 size={14} className="text-blue-500 fill-blue-500" />
          </div>
        </div>
        {reel.caption && (
          <p className="text-xs leading-relaxed text-shadow max-h-16 overflow-y-auto pr-2 whitespace-pre-wrap">
            {reel.caption}
          </p>
        )}
      </div>

      {showComments && (
        <div className="absolute inset-x-0 bottom-0 max-h-[60%] bg-white rounded-t-2xl z-30 flex flex-col shadow-2xl border-t border-gray-100 transition-all duration-300">
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
            <span className="font-bold text-xs text-gray-800">Comments ({reel.comments?.length || 0})</span>
            <button
              onClick={() => setShowComments(false)}
              className="text-xs font-bold text-gray-400 hover:text-gray-600"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {reel.comments && reel.comments.length > 0 ? (
              reel.comments.map((c) => (
                <div key={c.id} className="text-xs flex justify-between items-start">
                  <div>
                    <span className="font-semibold text-gray-800 mr-2">{c.username}</span>
                    <span className="text-gray-600">{c.content}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-gray-400 py-6">No comments yet.</p>
            )}
          </div>

          <form onSubmit={handleCommentSubmit} className="border-t border-gray-100 p-3 flex gap-2">
            <input
              type="text"
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 text-xs border border-gray-200 rounded-xl px-3 py-2 outline-none focus:ring-1 focus:ring-purple-400 focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-3 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-10" />
    </div>
  );
};

const ReelsPage = () => {
  const { reels, fetchReels } = useApi();
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchReels();
  }, []);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollPos = containerRef.current.scrollTop;
    const itemHeight = containerRef.current.clientHeight;
    const index = Math.round(scrollPos / itemHeight);
    if (index !== activeIndex && index >= 0 && index < reels.length) {
      setActiveIndex(index);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center min-h-[calc(100vh-80px)] py-4">
      {reels.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center max-w-sm shadow-sm">
          <div className="text-4xl mb-3">🎬</div>
          <h3 className="font-bold text-gray-700 mb-1">No Reels uploaded</h3>
          <p className="text-xs text-gray-400 mb-4">
            Create vertical video clips up to 90 seconds to showcase local activities.
          </p>
        </div>
      ) : (
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="w-full flex flex-col items-center gap-6 overflow-y-auto scroll-snap-y snap-mandatory select-none"
          style={{ maxHeight: 'calc(100vh - 120px)' }}
        >
          {reels.map((reel, idx) => (
            <div key={reel.id} className="snap-start w-full flex justify-center">
              <ReelPlayer reel={reel} active={idx === activeIndex} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReelsPage;
