import React, { useState } from 'react';
import { useApi } from '../ApiContext';
import PostCard from '../components/PostCard';
import SuggestedSidebar from '../components/SuggestedSidebar';
import { Compass, RefreshCw } from 'lucide-react';

const FeedPage = () => {
  const { posts, fetchPosts } = useApi();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-8">

      {/* Posts Feed Column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-xl font-extrabold flex items-center gap-2 tracking-tight text-gray-800">
            <Compass className="text-purple-600" />
            Explore Feed
          </h1>
          <button
            onClick={fetchPosts}
            className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-full transition-colors"
            title="Refresh feed"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {posts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center shadow-sm">
            <div className="text-4xl mb-3">📸</div>
            <h3 className="font-bold text-gray-700 mb-1">No posts yet</h3>
            <p className="text-xs text-gray-400 max-w-xs mx-auto mb-4">
              Share your memories or photos by creating a post.
            </p>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </div>

      {/* Suggested Users Sidebar */}
      <div className="hidden lg:block space-y-6">
        <SuggestedSidebar />
      </div>

    </div>
  );
};

export default FeedPage;
