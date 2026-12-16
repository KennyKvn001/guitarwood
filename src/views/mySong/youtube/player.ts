// Copyright 2026 Earwood
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";

const iframeScript = "https://www.youtube.com/iframe_api";
const timeoutMilliseconds = 15_000;
export const videoStates = {
  ended: 0,
  playing: 1,
  paused: 2,
  buffering: 3,
  cued: 5,
};
export interface VideoPlayer {
  getDuration(): number;
  getCurrentTime(): number;
  getPlayerState(): number;
  getPlaybackRate(): number;
  getAvailablePlaybackRates(): number[];
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setPlaybackRate(rate: number): void;
  getIframe(): HTMLIFrameElement;
  destroy(): void;
}
interface PlayerEvent {
  target: VideoPlayer;
}
interface PlayerConfig {
  videoId: string;
  playerVars: { origin: string; playsinline: 1; start: number; controls: 1 };
  events: {
    onReady: (event: PlayerEvent) => void;
    onStateChange: (event: PlayerEvent & { data: number }) => void;
    onError: (event: PlayerEvent & { data: number }) => void;
    onAutoplayBlocked: () => void;
  };
}
interface VideoAPI {
  Player: new (element: HTMLElement, config: PlayerConfig) => VideoPlayer;
}
declare global {
  interface Window {
    YT?: VideoAPI;
    onYouTubeIframeAPIReady?: () => void;
  }
}
let apiRequest: Promise<VideoAPI> | undefined;
export function loadVideoAPI() {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (apiRequest) {
    return apiRequest;
  }
  apiRequest = new Promise<VideoAPI>((resolve, reject) => {
    const script = document.createElement("script");
    const previous = window.onYouTubeIframeAPIReady;
    function release() {
      window.clearTimeout(timer);
      window.onYouTubeIframeAPIReady = previous;
      script.onerror = null;
    }
    function fail() {
      release();
      script.remove();
      apiRequest = undefined;
      reject(new Error("YouTube player unavailable"));
    }
    const timer = window.setTimeout(fail, timeoutMilliseconds);
    window.onYouTubeIframeAPIReady = () => {
      if (!window.YT?.Player) {
        fail();
        return;
      }
      release();
      resolve(window.YT);
      previous?.();
    };
    script.src = iframeScript;
    script.async = true;
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return apiRequest;
}
export function createVideoPlayer(
  api: VideoAPI,
  mount: HTMLElement,
  link: VideoLink,
  events: PlayerConfig["events"],
) {
  const child = document.createElement("div");
  mount.replaceChildren(child);
  return new api.Player(child, {
    videoId: link.id,
    playerVars: {
      origin: location.origin,
      playsinline: 1,
      start: Math.floor(link.start),
      controls: 1,
    },
    events,
  });
}
export interface VideoTrack {
  link: VideoLink;
  name: string;
  player: VideoPlayer;
}
export type SongMedia = Pick<
  HTMLAudioElement,
  | "play"
  | "pause"
  | "ended"
  | "paused"
  | "currentTime"
  | "playbackRate"
  | "preservesPitch"
>;
export function videoMedia(player: VideoPlayer): SongMedia {
  let requested: number | undefined;
  let from = 0;
  let beganAt = 0;
  // The iframe reports its old playhead while a network seek is buffering.
  // Keep that stale value from finishing a short loop before it has started.
  return {
    get currentTime() {
      const time = player.getCurrentTime();
      if (requested === undefined) {
        return time;
      }
      const elapsed = (performance.now() - beganAt) / 1000;
      if (
        elapsed < 5 &&
        Math.abs(time - requested) > 0.16 &&
        (Math.abs(time - from) < Math.abs(time - requested) ||
          player.getPlayerState() === videoStates.buffering)
      ) {
        return requested;
      }
      requested = undefined;
      return time;
    },
    set currentTime(time: number) {
      from = player.getCurrentTime();
      requested = time;
      beganAt = performance.now();
      player.seekTo(time, true);
    },
    get ended() {
      return (
        requested === undefined && player.getPlayerState() === videoStates.ended
      );
    },
    get paused() {
      return player.getPlayerState() !== videoStates.playing;
    },
    get playbackRate() {
      return player.getPlaybackRate();
    },
    set playbackRate(rate: number) {
      if (player.getPlaybackRate() !== rate) {
        player.setPlaybackRate(rate);
      }
    },
    preservesPitch: true,
    play() {
      player.playVideo();
      return Promise.resolve();
    },
    pause() {
      player.pauseVideo();
    },
  };
}
