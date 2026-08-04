import React, { useState } from 'react';
import { useApi, API_BASE_URL } from '../ApiContext';
import { Heart, MessageCircle, Send, Trash2, CheckCircle2 } from 'lucide-react';

const PostCard = ({ post }) => {
  const { toggleLike, addComment, deletePost } = useApi();
  const [commentText, setCommentText] = useState('');

  const handleLike = () => {
    toggleLike(post.id, 'post');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText, 'post');
    setCommentText('');
  };

  return (
    <article className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-xs">
              me
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-sm text-gray-800">
              me
              <CheckCircle2 size={14} className="text-blue-500 fill-blue-500" />
            </div>
            <span className="text-[10px] text-gray-400">Local Area</span>
          </div>
        </div>
        <button
          onClick={() => deletePost(post.id)}
          className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
          title="Delete Post"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="bg-black/5 aspect-square flex items-center justify-center overflow-hidden">
        <img
          src={`${API_BASE_URL}${post.media_url}`}
          alt={post.caption || "Post Image"}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 space-y-3">
        <div className="flex gap-4">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 transition-transform active:scale-90 ${
              post.is_liked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
            }`}
          >
            <Heart size={24} className={post.is_liked ? 'fill-current' : ''} />
            <span className="text-sm font-semibold">{post.like_count}</span>
          </button>
          <div className="flex items-center gap-1.5 text-gray-600">
            <MessageCircle size={24} />
            <span className="text-sm font-semibold">{post.comments?.length || 0}</span>
          </div>
        </div>

        {post.caption && (
          <div className="text-sm">
            <span className="font-semibold text-gray-800 mr-2">me</span>
            <span className="text-gray-700 leading-relaxed whitespace-pre-wrap">{post.caption}</span>
          </div>
        )}

        {post.comments && post.comments.length > 0 && (
          <div className="border-t border-gray-100 pt-3 space-y-2 max-h-36 overflow-y-auto">
            {post.comments.map((comment) => (
              <div key={comment.id} className="text-xs flex justify-between items-start">
                <div>
                  <span className="font-semibold text-gray-800 mr-2">{comment.username}</span>
                  <span className="text-gray-600">{comment.content}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleCommentSubmit} className="flex gap-2 border-t border-gray-100 pt-3">
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="flex-1 text-xs outline-none bg-transparent placeholder-gray-400 focus:text-gray-800"
          />
          <button
            type="submit"
            disabled={!commentText.trim()}
            className="text-purple-600 hover:text-purple-700 font-semibold text-xs disabled:opacity-30 transition-opacity"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </article>
  );
};

export default PostCard;
