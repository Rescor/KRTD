import { useNowPlaying } from "../hooks/useNowPlaying";
import NowPlaying from "../components/NowPlaying/NowPlaying";
import Loader from "../components/UI/Loader/Loader";

const DEBUG = localStorage.getItem('debug');

export default function MainPage() {
  const nowPlaying = useNowPlaying();

  return <>
    <NowPlaying data={nowPlaying} />
    {DEBUG && <>
      <Loader />
      {(nowPlaying ? <p style={{textAlign: 'center'}}>TrackID: {nowPlaying.now_playing.song.id}</p> :
        <span>Loading...</span>)}
    </>}
  </>
}
