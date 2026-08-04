import React from 'react';
import { useApi } from '../ApiContext';
import { UserPlus, UserCheck, Sparkles } from 'lucide-react';

const SUGGESTED_USERS = [
  { username: 'traveler_glob', label: 'Recommended for you' },
  { username: 'gourmet_local', label: 'Local food expert' },
  { username: 'tech_ninja', label: 'Tech reviewer' },
  { username: 'cat_mommy', label: 'Followed by me_too' },
];

const SuggestedSidebar = () => {
  const { followingList, toggleFollow } = useApi();

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
          <Sparkles size={16} className="text-yellow-500 fill-yellow-500" />
          Suggested for you
        </h3>
      </div>

      <div className="space-y-3.5">
        {SUGGESTED_USERS.map((user) => {
          const isFollowing = followingList.includes(user.username);
          return (
            <div key={user.username} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 border border-gray-200">
                  {user.username.slice(0, 2)}
                </div>
                <div>
                  <div className="font-semibold text-gray-800">{user.username}</div>
                  <div className="text-[10px] text-gray-400">{user.label}</div>
                </div>
              </div>

              <button
                onClick={() => toggleFollow(user.username)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  isFollowing
                    ? 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SuggestedSidebar;
