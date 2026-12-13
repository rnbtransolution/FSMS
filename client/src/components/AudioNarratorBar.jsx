import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function AudioNarratorBar({ chapterId, title }) {
  const { lang, t } = useLang();
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [loadError, setLoadError] = useState(false);

  const src = chapterId ? `/audio/${chapterId}-${lang}.mp3` : '';

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoadError(false);
  }, [src]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      try {
        el.playbackRate = rate;
        await el.play();
        setPlaying(true);
      } catch {
        setLoadError(true);
      }
    }
  };

  const handleSeek = (e) => {
    const el = audioRef.current;
    if (!el) return;
    const nextTime = Number(e.target.value);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  if (!src) return null;

  return (
    <div className="audio-bar" role="region" aria-label={t('เสียงบรรยายบทเรียน', 'Chapter Audio Briefing')}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setLoadError(true);
        }}
      />

      <div className="audio-bar-top">
        <div className="audio-bar-left">
          <button
            type="button"
            className={`audio-play-circle ${playing ? 'active' : ''}`}
            onClick={togglePlay}
            disabled={loadError}
            aria-label={playing ? t('พักเสียงบรรยาย', 'Pause audio') : t('เล่นเสียงบรรยาย', 'Play audio')}
          >
            {playing ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
          </button>

          <div style={{ minWidth: 0 }}>
            <div className="audio-kicker">
              <Volume2 size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              {t('เสียงบรรยายบทเรียน (Studio Neural Audio)', 'STUDIO AUDIO BRIEFING')}
            </div>
            <div className="audio-title">{title}</div>
          </div>
        </div>

        <div className="audio-bar-controls">
          {playing && (
            <div className="audio-wave" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          )}

          <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--teal-dark)', fontWeight: 600 }}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <select
            aria-label={t('ความเร็วเสียง', 'Playback speed')}
            className="audio-speed"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          >
            <option value={0.9}>0.9x</option>
            <option value={1.0}>1.0x</option>
            <option value={1.15}>1.15x</option>
            <option value={1.25}>1.25x</option>
          </select>
        </div>
      </div>

      <input
        type="range"
        className="audio-scrubber"
        aria-label={t('เลื่อนตำแหน่งเสียงบรรยาย', 'Seek audio timeline')}
        min={0}
        max={duration || 100}
        step={0.1}
        value={currentTime}
        onChange={handleSeek}
        disabled={loadError || !duration}
      />
    </div>
  );
}
