import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ApiProvider } from './ApiContext';
import Sidebar from './components/Sidebar';
import CreateModal from './components/CreateModal';
import FeedPage from './pages/FeedPage';
import ReelsPage from './pages/ReelsPage';
import ProfilePage from './pages/ProfilePage';

function App() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <ApiProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row pb-16 md:pb-0">

          {/* Persistent Navigation */}
          <Sidebar onCreateClick={() => setIsCreateOpen(true)} />

          {/* Main Content Area */}
          <main className="flex-1 md:pl-64 min-h-screen">
            <Routes>
              <Route path="/" element={<FeedPage />} />
              <Route path="/reels" element={<ReelsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </main>

          {/* Create Modal */}
          <CreateModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />

        </div>
      </BrowserRouter>
    </ApiProvider>
  );
}

export default App;
