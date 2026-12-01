'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { stopSpeech } from '@/lib/speech';

/**
 * Stops any ongoing TTS / HTMLAudio playback whenever the user navigates to a new route
 * or unmounts/leaves the page.
 */
export default function RouteAudioCleanup() {
  const pathname = usePathname();

  useEffect(() => {
    stopSpeech();
    return () => {
      stopSpeech();
    };
  }, [pathname]);

  return null;
}
