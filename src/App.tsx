import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { createContext, useContext } from 'react';
import { usePlayer } from './hooks/usePlayer';
import type { Station, PlayerState } from './types';
import Navbar from './components/Navbar';
import AudioPlayer from './components/Audioplayer';
import BackgroundBlobs from './components/BackgroundBlobs';
import HomePage from './pages/HomePage';
import LivePage from './pages/LivePage';
import NewsPage from './pages/NewsPage';
import ShowsPage from './pages/ShowsPage';
import AboutPage from './pages/AboutPage';
import AdminRoute from './admin/AdminRoute';

interface PlayerContextType extends PlayerState {
  play: (station: Station) => void;
  pause: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function usePlayerContext() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayerContext must be used inside PlayerProvider');
  return ctx;
}

/** Site public : navbar, blobs de fond et lecteur audio persistant. */
function PublicLayout({ children }: { children: React.ReactNode }) {
  const player = usePlayerContext();
  return (
    <>
      <BackgroundBlobs />
      <Navbar />
      <main
        style={{
          paddingTop: 'var(--navbar-h)',
          paddingBottom: player.currentStation ? 'var(--player-h)' : '0',
          minHeight: '100vh',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {children}
      </main>
      {player.currentStation && <AudioPlayer />}
    </>
  );
}

export default function App() {
  const player = usePlayer();

  return (
    <PlayerContext.Provider value={player}>
      <BrowserRouter>
        <Routes>
          {/* Console d'administration — plein écran, sans navbar ni lecteur */}
          <Route path="/admin" element={<AdminRoute />} />

          {/* Site public */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/live" element={<PublicLayout><LivePage /></PublicLayout>} />
          <Route path="/actualites" element={<PublicLayout><NewsPage /></PublicLayout>} />
          <Route path="/emissions" element={<PublicLayout><ShowsPage /></PublicLayout>} />
          <Route path="/a-propos" element={<PublicLayout><AboutPage /></PublicLayout>} />
        </Routes>
      </BrowserRouter>
    </PlayerContext.Provider>
  );
}