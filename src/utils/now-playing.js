// AzuraCast pushes "now playing" updates through Centrifugo over SSE.
const NOW_PLAYING_SSE_BASE_URL = 'https://krtd.049406.xyz/api/live/nowplaying/sse';
const STATION_CHANNEL = 'station:krtd';

// "recover" makes Centrifugo put the latest publication from the channel history into the first "connect" message,
// so the current track arrives right away. Without it the first update comes only with the next publication.
const CONNECT_COMMAND = { subs: { [STATION_CHANNEL]: { recover: true } } };

const nowPlayingSseUrl = new URL(NOW_PLAYING_SSE_BASE_URL);
nowPlayingSseUrl.searchParams.set('cf_connect', JSON.stringify(CONNECT_COMMAND));
export const NOW_PLAYING_SSE_URL = nowPlayingSseUrl.toString();

export function parseNowPlayingMessage(nowPlayingMessageText) {
  const nowPlayingMessage = JSON.parse(nowPlayingMessageText);

  const isKeepAliveMessage = Object.keys(nowPlayingMessage).length === 0;
  if (isKeepAliveMessage) {
    return null;
  }

  if (nowPlayingMessage.connect) {
    const publications = nowPlayingMessage.connect.subs?.[STATION_CHANNEL]?.publications ?? [];
    const latestPublication = publications.at(-1);
    const nowPlaying = latestPublication?.data.np ?? null;
    return nowPlaying;
  }

  // A regular publication arrives every 11–18 seconds, even when the track has not changed.
  if (nowPlayingMessage.pub) {
    const nowPlaying = nowPlayingMessage.pub.data.np;
    return nowPlaying;
  }

  throw new Error(`Unexpected now playing message: ${nowPlayingMessageText}`);
}
