import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PlayerContext } from '../context/player';
import { SiteContext } from '../context/site';
import { useLoader } from '../hooks/useLoader';
import { usePlayer } from '../hooks/usePlayer';
import { publicApi } from '../lib/api';
import AudioPlayer from './AudioPlayer';
import BackgroundBlobs from './BackgroundBlobs';
import Footer from './Footer';
import Navbar from './Navbar';
import SplashScreen from './SplashScreen';

/** Site public : charge les données, fournit le lecteur audio persistant. */
export default function PublicLayout() {
  const player = usePlayer();
  const { data, error, reload } = useLoader(publicApi.site);
  const { pathname } = useLocation();

  // Remonte en haut de page à chaque navigation
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  if (!data) return <SplashScreen error={error ?? null} onRetry={reload} />;

  return (
    <SiteContext.Provider value={data}>
      <PlayerContext.Provider value={player}>
        <BackgroundBlobs />
        <Navbar />
        <main
          style={{
            paddingTop: 'var(--navbar-h)',
            minHeight: '100vh',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Outlet />
        </main>
        <Footer />
        {player.currentStation && <div style={{ height: 'var(--player-h)' }} />}
        {player.currentStation && <AudioPlayer />}
      </PlayerContext.Provider>
    </SiteContext.Provider>
  );
}
