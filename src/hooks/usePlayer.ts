import { useCallback, useEffect, useRef, useState } from 'react';
import type { Station } from '../types';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface Player {
  currentStation: Station | null;
  status: PlayerStatus;
  isPlaying: boolean;
  isLoading: boolean;
  /** 0 → 1 */
  volume: number;
  isMuted: boolean;
  play: (station: Station) => void;
  pause: () => void;
  /** Lecture si à l'arrêt, pause si en cours */
  toggle: (station: Station) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
}

const VOLUME_KEY = 'radio:volume';

function storedVolume(): number {
  const v = Number(localStorage.getItem(VOLUME_KEY));
  return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.8;
}

/**
 * Lecteur de flux en direct. Une pause coupe vraiment le flux (pas de téléchargement
 * en arrière-plan) et la reprise se reconnecte au direct au lieu de rejouer un
 * tampon périmé.
 */
export function usePlayer(): Player {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [volume, setVolumeState] = useState(storedVolume);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.volume = storedVolume();
    audioRef.current = audio;

    const onPlaying = () => setStatus('playing');
    const onWaiting = () => setStatus((s) => (s === 'paused' || s === 'idle' ? s : 'loading'));
    const onError = () => {
      if (audio.getAttribute('src')) setStatus('error');
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, []);

  const play = useCallback((station: Station) => {
    const audio = audioRef.current;
    if (!audio || !station.streamUrl) {
      setCurrentStation(station);
      setStatus('error');
      return;
    }
    setCurrentStation(station);
    setStatus('loading');
    audio.src = station.streamUrl;
    audio.play().catch((err: DOMException) => {
      // AbortError : une autre action a interrompu la lecture, ce n'est pas une panne
      if (err.name !== 'AbortError') setStatus('error');
    });
  }, []);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setStatus('paused');
  }, []);

  const toggle = useCallback(
    (station: Station) => {
      const active = currentStation?.id === station.id && (status === 'playing' || status === 'loading');
      if (active) pause();
      else play(station);
    },
    [currentStation, status, play, pause],
  );

  const setVolume = useCallback((v: number) => {
    const value = Math.min(1, Math.max(0, v));
    const audio = audioRef.current;
    if (audio) {
      audio.volume = value;
      audio.muted = value === 0;
    }
    setVolumeState(value);
    setIsMuted(value === 0);
    if (value > 0) localStorage.setItem(VOLUME_KEY, String(value));
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const muted = !audio.muted;
    audio.muted = muted;
    if (!muted && audio.volume === 0) {
      audio.volume = 0.5;
      setVolumeState(0.5);
    }
    setIsMuted(muted);
  }, []);

  // Contrôles système (écran verrouillé, casque, clavier multimédia)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentStation) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentStation.currentShow || currentStation.name,
      artist: currentStation.name,
      album: currentStation.frequency,
      artwork: currentStation.coverImage ? [{ src: currentStation.coverImage, sizes: '512x512' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => play(currentStation));
    navigator.mediaSession.setActionHandler('pause', pause);
    navigator.mediaSession.setActionHandler('stop', pause);
    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
      navigator.mediaSession.setActionHandler('stop', null);
    };
  }, [currentStation, play, pause]);

  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = status === 'playing' ? 'playing' : status === 'idle' ? 'none' : 'paused';
    }
  }, [status]);

  return {
    currentStation,
    status,
    isPlaying: status === 'playing',
    isLoading: status === 'loading',
    volume,
    isMuted,
    play,
    pause,
    toggle,
    setVolume,
    toggleMute,
  };
}
