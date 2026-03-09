"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const SONG_START_SECONDS = 43;

export default function Home() {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const loopedOnceRef = useRef(false);
  const loopCycleRef = useRef(0);
  const [opened, setOpened] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, index) => ({
        id: index,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 1.8}s`,
        duration: `${4 + Math.random() * 3.2}s`,
        sway: `${-16 + Math.random() * 32}px`,
        rotation: `${Math.random() * 360}deg`,
        size: `${7 + Math.random() * 8}px`,
      })),
    []
  );

  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video || !audio) return;

    const handleVideoEnd = async () => {
      if (!loopedOnceRef.current) {
        loopedOnceRef.current = true;
        loopCycleRef.current = 1;
        video.currentTime = 0;
        try {
          await video.play();
          setPlaying(true);
        } catch {
          setPlaying(false);
        }
        return;
      }

      audio.pause();
      audio.currentTime = SONG_START_SECONDS;
      setPlaying(false);
    };

    const handleVideoPause = () => {
      if (!video.ended) {
        audio.pause();
        setPlaying(false);
      }
    };

    const handleVideoPlay = async () => {
      if (audio.currentTime < SONG_START_SECONDS) {
        audio.currentTime = SONG_START_SECONDS;
      }
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    };

    const syncAudio = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const expectedElapsed = loopCycleRef.current * duration + video.currentTime;
      const drift = Math.abs((audio.currentTime - SONG_START_SECONDS) - expectedElapsed);
      if (drift > 0.25) {
        audio.currentTime = SONG_START_SECONDS + expectedElapsed;
      }
    };

    video.addEventListener("ended", handleVideoEnd);
    video.addEventListener("pause", handleVideoPause);
    video.addEventListener("play", handleVideoPlay);
    video.addEventListener("timeupdate", syncAudio);

    return () => {
      video.removeEventListener("ended", handleVideoEnd);
      video.removeEventListener("pause", handleVideoPause);
      video.removeEventListener("play", handleVideoPlay);
      video.removeEventListener("timeupdate", syncAudio);
    };
  }, []);

  const startExperience = async () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video || !audio) return;

    loopedOnceRef.current = false;
    loopCycleRef.current = 0;
    video.currentTime = 0;
    audio.currentTime = SONG_START_SECONDS;
    setOpened(true);

    try {
      await Promise.all([video.play(), audio.play()]);
      setPlaying(true);
      setReady(true);
    } catch {
      setPlaying(false);
      setReady(true);
    }
  };

  return (
    <main className={`stage ${opened ? "is-open" : ""}`}>
      <div className="bg-glow bg-glow-a" />
      <div className="bg-glow bg-glow-b" />
      <div className="sparkle-grid" />
      <div className={`confetti-layer ${opened ? "show" : ""}`} aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="confetti"
            style={{
              "--left": piece.left,
              "--delay": piece.delay,
              "--duration": piece.duration,
              "--sway": piece.sway,
              "--rotate": piece.rotation,
              "--size": piece.size,
            }}
          />
        ))}
      </div>

      <section className={`reveal ${opened ? "reveal-hide" : ""}`}>
        <p className="kicker">For Precious, always</p>
        <h1>My Precious</h1>
        <p className="subtitle">
          Precious, I want us like this for the rest of our lives, choosing each
          other every day, in every season. I will love you for the rest of my
          life with all my heart, faithfully, deeply, and forever.
        </p>
        <button className="open-btn" onClick={startExperience}>
          Open My Heart
        </button>
      </section>

      <section className={`experience ${opened ? "show" : ""}`}>
        <div className={`video-wrap ${ready ? "ready" : ""}`}>
          <video
            ref={videoRef}
            className="video"
            src="/baby.mp4"
            playsInline
            controls
            preload="auto"
          />
          <div className="frame" aria-hidden="true" />
        </div>

        <audio ref={audioRef} src="/babe-song.mp3" preload="auto" />

        <p className="hint">
          {playing
            ? "Enjoy this moment, my love."
            : "Press play on the video if autoplay is blocked."}
        </p>
      </section>
    </main>
  );
}
