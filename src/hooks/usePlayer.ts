import { useState, useRef, useCallback, useEffect } from 'react';
import type { Station, PlayerState } from '../types';

export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<PlayerState>({
    isPlaying: false,
    volume: 0.8,
    isMuted: false,
    currentStation: null,
    isLoading: false,
  });

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = state.volume;

    const audio = audioRef.current;

    const handleLoadStart = () =>
      setState((s: PlayerState) => ({ ...s, isLoading: true }));
    const handleCanPlay = () =>
      setState((s: PlayerState) => ({ ...s, isLoading: false }));
    const handleError = () =>
      setState((s: PlayerState) => ({ ...s, isLoading: false, isPlaying: false }));

    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const play = useCallback((station: Station) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (state.currentStation?.id === station.id) {
      if (state.isPlaying) {
        audio.pause();
        setState((s: PlayerState) => ({ ...s, isPlaying: false }));
      } else {
        audio.play().catch(() => {});
        setState((s: PlayerState) => ({ ...s, isPlaying: true }));
      }
      return;
    }

    audio.src = station.streamUrl;
    audio.play().catch(() => {
      setState((s: PlayerState) => ({ ...s, isPlaying: false, isLoading: false }));
    });
    setState((s: PlayerState) => ({
      ...s,
      currentStation: station,
      isPlaying: true,
    }));
  }, [state]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setState((s: PlayerState) => ({ ...s, isPlaying: false }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) audioRef.current.volume = volume;
    setState((s: PlayerState) => ({ ...s, volume, isMuted: volume === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const muted = !state.isMuted;
    audio.muted = muted;
    setState((s: PlayerState) => ({ ...s, isMuted: muted }));
  }, [state.isMuted]);

  return { ...state, play, pause, setVolume, toggleMute };
}