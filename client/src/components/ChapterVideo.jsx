import React, { useEffect, useState } from 'react';
import { PlayCircle } from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';
import AudioNarratorBar from './AudioNarratorBar.jsx';

// Chapter video lesson (Thai). Falls back to the audio briefing when the
// chapter has no video yet or the learner is reading in English.
export default function ChapterVideo({ chapterId, title }) {
  const { lang, t } = useLang();
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setMissing(false);
  }, [chapterId, lang]);

  if (!chapterId) return null;
  if (lang !== 'th' || missing) {
    return <AudioNarratorBar chapterId={chapterId} title={title} />;
  }

  return (
    <div className="chapter-video" role="region" aria-label={t('วิดีโอบทเรียน', 'Chapter video')}>
      <div className="chapter-video-kicker">
        <PlayCircle size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
        {t('วิดีโอบทเรียน', 'CHAPTER VIDEO')}
      </div>
      <video
        key={chapterId}
        className="chapter-video-player"
        src={`/video/${chapterId}-th.mp4`}
        poster={`/video/${chapterId}-th.jpg`}
        controls
        preload="metadata"
        playsInline
        controlsList="nodownload"
        onError={() => setMissing(true)}
      />
    </div>
  );
}
