import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ApiContext = createContext();

export const API_BASE_URL = 'http://localhost:8000';

export const ApiProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [reels, setReels] = useState([]);
  const [followingCount, setFollowingCount] = useState(0);
  const [followingList, setFollowingList] = useState([]);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  const fetchReels = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/reels`);
      setReels(response.data);
    } catch (error) {
      console.error("Error fetching reels:", error);
    }
  };

  const fetchFollows = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/follows`);
      setFollowingCount(response.data.following_count);
      setFollowingList(response.data.following_list);
    } catch (error) {
      console.error("Error fetching follows:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchReels();
    fetchFollows();
  }, []);

  const uploadPost = async (file, caption) => {
    const formData = new FormData();
    formData.append('media_file', file);
    if (caption) formData.append('caption', caption);

    try {
      await axios.post(`${API_BASE_URL}/posts`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchPosts();
    } catch (error) {
      throw error;
    }
  };

  const uploadReel = async (file, caption) => {
    const formData = new FormData();
    formData.append('media_file', file);
    if (caption) formData.append('caption', caption);

    try {
      await axios.post(`${API_BASE_URL}/reels`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchReels();
    } catch (error) {
      throw error;
    }
  };

  const toggleLike = async (postId, postType) => {
    try {
      await axios.post(`${API_BASE_URL}/likes/${postId}`);
      if (postType === 'post') {
        fetchPosts();
      } else {
        fetchReels();
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const addComment = async (postId, content, postType) => {
    try {
      await axios.post(`${API_BASE_URL}/comments`, {
        post_id: postId,
        content: content,
        username: "me"
      });
      if (postType === 'post') {
        fetchPosts();
      } else {
        fetchReels();
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const deleteComment = async (commentId, postType) => {
    try {
      await axios.delete(`${API_BASE_URL}/comments/${commentId}`);
      if (postType === 'post') {
        fetchPosts();
      } else {
        fetchReels();
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  const toggleFollow = async (username) => {
    try {
      await axios.post(`${API_BASE_URL}/follows`, { username });
      fetchFollows();
    } catch (error) {
      console.error("Error toggling follow:", error);
    }
  };

  const deletePost = async (postId) => {
    try {
      await axios.delete(`${API_BASE_URL}/posts/${postId}`);
      fetchPosts();
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const deleteReel = async (reelId) => {
    try {
      await axios.delete(`${API_BASE_URL}/reels/${reelId}`);
      fetchReels();
    } catch (error) {
      console.error("Error deleting reel:", error);
    }
  };

  return (
    <ApiContext.Provider value={{
      posts,
      reels,
      followingCount,
      followingList,
      uploadPost,
      uploadReel,
      toggleLike,
      addComment,
      deleteComment,
      toggleFollow,
      deletePost,
      deleteReel,
      fetchPosts,
      fetchReels,
      fetchFollows,
    }}>
      {children}
    </ApiContext.Provider>
  );
};

export const useApi = () => useContext(ApiContext);
