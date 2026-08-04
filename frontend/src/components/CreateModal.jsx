import React, { useState } from 'react';
import { useApi } from '../ApiContext';
import { X, Image, Film, AlertCircle } from 'lucide-react';

const CreateModal = ({ isOpen, onClose }) => {
  const { uploadPost, uploadReel } = useApi();
  const [postType, setPostType] = useState('post'); // 'post' | 'reel'
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image or video file.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (postType === 'post') {
        await uploadPost(file, caption);
      } else {
        await uploadReel(file, caption);
      }
      setCaption('');
      setFile(null);
      setPreviewUrl('');
      onClose();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.detail) {
        setError(err.response.data.detail.error_msg || 'An error occurred during upload.');
      } else {
        setError('Upload failed. Please check the format, size, or video length.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden relative border border-gray-100">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Create New Post</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => { setPostType('post'); setFile(null); setPreviewUrl(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-colors ${
                postType === 'post' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Image size={16} />
              Post (Image)
            </button>
            <button
              type="button"
              onClick={() => { setPostType('reel'); setFile(null); setPreviewUrl(''); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-colors ${
                postType === 'reel' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Film size={16} />
              Reel (Video)
            </button>
          </div>

          <div className="border-2 border-dashed border-gray-200 hover:border-purple-300 rounded-xl overflow-hidden min-h-[180px] flex flex-col items-center justify-center relative bg-gray-50 p-4 transition-colors">
            {previewUrl ? (
              postType === 'post' ? (
                <img src={previewUrl} alt="Preview" className="w-full max-h-48 object-contain rounded-lg" />
              ) : (
                <video src={previewUrl} className="w-full max-h-48 object-contain rounded-lg" controls />
              )
            ) : (
              <div className="text-center space-y-2 pointer-events-none">
                <div className="p-3 bg-white rounded-full inline-block shadow-sm text-gray-400">
                  {postType === 'post' ? <Image size={24} /> : <Film size={24} />}
                </div>
                <p className="text-xs text-gray-500 font-medium">
                  Click to select {postType === 'post' ? 'an image' : 'a video'}
                </p>
                <p className="text-[10px] text-gray-400">
                  {postType === 'post' ? 'JPG, PNG up to 10MB' : 'MP4 up to 100MB (max 90s)'}
                </p>
              </div>
            )}
            <input
              type="file"
              accept={postType === 'post' ? 'image/jpeg,image/png' : 'video/mp4'}
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/20 focus:border-purple-400 resize-none h-20"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-600 text-xs p-3 rounded-lg border border-red-100">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-lg disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {loading ? 'Uploading...' : 'Share'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateModal;
