import { useEffect, useState } from 'react';
import { NOW_PLAYING_SSE_URL, parseNowPlayingMessage } from '../utils/now-playing';

const RECONNECT_DELAY_MS = 10_000;

export function useNowPlaying() {
  const [nowPlaying, setNowPlaying] = useState(null);

  useEffect(() => {
    let nowPlayingStream = null;
    let reconnectTimeoutId = null;

    function openNowPlayingStream() {
      nowPlayingStream = new EventSource(NOW_PLAYING_SSE_URL);

      nowPlayingStream.onmessage = (event) => {
        const nowPlayingFromMessage = parseNowPlayingMessage(event.data);
        if (nowPlayingFromMessage) {
          setNowPlaying(nowPlayingFromMessage);
        }
      };

      nowPlayingStream.onerror = () => {
        nowPlayingStream.close();
        reconnectTimeoutId = setTimeout(openNowPlayingStream, RECONNECT_DELAY_MS);
      };
    }

    openNowPlayingStream();

    return () => {
      clearTimeout(reconnectTimeoutId);
      nowPlayingStream.close();
    };
  }, []);

  return nowPlaying;
}
