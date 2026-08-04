import React, { useState } from 'react';
import { useApi, API_BASE_URL } from '../ApiContext';
import { Grid, Film, Settings, Heart, MessageCircle } from 'lucide-react';

const ProfilePage = () => {
  const { posts, reels, followingCount } = useApi();
  const [tab, setTab] = useState('posts'); // 'posts' | 'reels'

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">

      {/* Profile Info Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 border-b border-gray-200 pb-10">
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-1 shadow-md">
          <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-extrabold text-3xl text-gray-700">
            me
          </div>
        </div>

        <div className="flex-1 space-y-4 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h2 className="text-xl font-bold text-gray-800">me</h2>
            <button className="px-4 py-1.5 border border-gray-300 rounded-lg text-xs font-bold hover:bg-gray-50 transition-colors">
              Edit Profile
            </button>
            <Settings className="text-gray-600 cursor-pointer hover:rotate-45 transition-transform" size={18} />
          </div>

          <div className="flex justify-center md:justify-start gap-8 text-sm">
            <div>
              <span className="font-bold text-gray-800">{posts.length}</span> <span className="text-gray-500">posts</span>
            </div>
            <div>
              <span className="font-bold text-gray-800">{reels.length}</span> <span className="text-gray-500">reels</span>
            </div>
            <div>
              <span className="font-bold text-gray-800">{followingCount}</span> <span className="text-gray-500">following</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="font-bold text-sm text-gray-800">My Local Account</div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-md">
              Local sandbox offline Instagram. Powered by React, FastAPI, and SQLite.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex justify-center gap-12 border-b border-gray-200 text-sm">
        <button
          onClick={() => setTab('posts')}
          className={`flex items-center gap-2 pb-4 font-bold border-b-2 transition-all ${
            tab === 'posts' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Grid size={16} />
          POSTS
        </button>
        <button
          onClick={() => setTab('reels')}
          className={`flex items-center gap-2 pb-4 font-bold border-b-2 transition-all ${
            tab === 'reels' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Film size={16} />
          REELS
        </button>
      </div>

      {/* Media Grid */}
      {tab === 'posts' ? (
        posts.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-xs">No posts uploaded yet.</div>
        ) : (
          <div className="grid grid-cols-3 gap-1 md:gap-4">
            {posts.map((post) => (
              <div key={post.id} className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative group cursor-pointer">
                <img
                  src={`${API_BASE_URL}${post.media_url}`}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <Heart size={16} className="fill-current" />
                    {post.like_count}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MessageCircle size={16} className="fill-current" />
                    {post.comments?.length || 0}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        reels.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-xs">No Reels uploaded yet.</div>
        ) : (
          <div className="grid grid-cols-3 gap-1 md:gap-4">
            {reels.map((reel) => (
              <div key={reel.id} className="aspect-[9/16] bg-gray-100 rounded-lg overflow-hidden relative group cursor-pointer">
                <video
                  src={`${API_BASE_URL}${reel.media_url}`}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white text-xs font-bold">
                  <div className="flex items-center gap-1.5">
                    <Heart size={16} className="fill-current" />
                    {reel.like_count}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MessageCircle size={16} className="fill-current" />
                    {reel.comments?.length || 0}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

    </div>
  );
};

export default ProfilePage;
