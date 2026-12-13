/**
 * R&B Transolution — Food Handler Voiceover Generator
 *
 * Generates studio-quality MP3 audio briefings for all 20 training chapters (TH + EN)
 * into client/public/audio/<chapterId>-<lang>.mp3.
 *
 * Usage:
 *   # 1. Microsoft Neural Voices (free, local edge-tts — default)
 *   npm run audio:generate
 *   npm run audio:generate -- --th-voice th-TH-PremwadeeNeural --en-voice en-US-AvaMultilingualNeural
 *
 *   # Only some chapters (prefix match), e.g. just Module 5:
 *   npm run audio:generate -- --only ch-5-
 *
 *   # 2. Cloned Voice via ElevenLabs (requires ELEVENLABS_API_KEY & ELEVENLABS_VOICE_ID in .env)
 *   npm run audio:generate -- --provider elevenlabs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { CURRICULUM_MODULES } from '../server/data/curriculum.js';

const execFileAsync = promisify(execFile);

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const provider = getArg('--provider', process.env.VOICE_PROVIDER || 'edge').toLowerCase();
const thVoice = getArg('--th-voice', process.env.VOICE_TH || 'th-TH-NiwatNeural');
const enVoice = getArg('--en-voice', process.env.VOICE_EN || 'en-US-AndrewNeural');
const edgeRate = getArg('--rate', '-4%');
const onlyPrefix = getArg('--only', '');

function normalizeForSpeech(text, lang) {
  let clean = String(text || '');
  if (lang === 'en') {
    clean = clean
      .replace(/&/g, ' and ')
      .replace(/≥/g, 'at least ')
      .replace(/≤/g, 'at most ')
      .replace(/°C/g, ' degrees Celsius')
      .replace(/—/g, ', ');
  } else {
    clean = clean
      .replace(/&/g, ' และ ')
      .replace(/≥/g, 'อย่างน้อย ')
      .replace(/≤/g, 'ไม่เกิน ')
      .replace(/°C/g, ' องศาเซลเซียส')
      .replace(/—/g, ' ');
  }
  return clean.replace(/\s+/g, ' ').trim();
}

const OUT_DIR = path.resolve(import.meta.dirname, '../client/public/audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

async function generateWithEdgeTts({ text, voice, outPath }) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await execFileAsync(
        'edge-tts',
        ['--voice', voice, `--rate=${edgeRate}`, '--text', text, '--write-media', outPath],
        { timeout: 60000 }
      );
      if (fs.existsSync(outPath) && fs.statSync(outPath).size > 1024) return;
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
  }
}

async function generateWithElevenLabs({ text, voiceId, apiKey, outPath }) {
  if (!apiKey || !voiceId) {
    throw new Error(
      'Missing ELEVENLABS_API_KEY or ELEVENLABS_VOICE_ID in .env. Set both to generate with your cloned voice.'
    );
  }
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.52,
        similarity_boost: 0.78,
        style: 0.25,
        use_speaker_boost: true,
      },
    }),
    signal: AbortSignal.timeout(45000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs API error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const arrayBuf = await res.arrayBuffer();
  fs.writeFileSync(outPath, Buffer.from(arrayBuf));
}

const jobs = [];
for (const mod of CURRICULUM_MODULES) {
  for (const ch of mod.chapters) {
    if (onlyPrefix && !ch.id.startsWith(onlyPrefix)) continue;
    jobs.push({
      chapterId: ch.id,
      lang: 'th',
      text: normalizeForSpeech(`${ch.titleTh} ${ch.narrationTh}`, 'th'),
      voice: thVoice,
      outPath: path.join(OUT_DIR, `${ch.id}-th.mp3`),
    });
    jobs.push({
      chapterId: ch.id,
      lang: 'en',
      text: normalizeForSpeech(`${ch.titleEn}. ${ch.narrationEn}`, 'en'),
      voice: enVoice,
      outPath: path.join(OUT_DIR, `${ch.id}-en.mp3`),
    });
  }
}

console.log(`Generating ${jobs.length} audio tracks using provider="${provider}"...`);
if (provider === 'edge') {
  console.log(`  Thai voice:    ${thVoice}`);
  console.log(`  English voice: ${enVoice}`);
}

// Run 2 concurrent jobs cleanly to avoid upstream throttling
const CONCURRENCY = 2;
let completed = 0;

async function worker(queue) {
  while (queue.length > 0) {
    const job = queue.shift();
    if (!job) break;
    if (provider === 'elevenlabs') {
      await generateWithElevenLabs({
        text: job.text,
        voiceId: process.env.ELEVENLABS_VOICE_ID,
        apiKey: process.env.ELEVENLABS_API_KEY,
        outPath: job.outPath,
      });
    } else if (provider === 'edge') {
      await generateWithEdgeTts({
        text: job.text,
        voice: job.voice,
        outPath: job.outPath,
      });
    } else {
      throw new Error(`Unsupported provider "${provider}". Use "edge" or "elevenlabs".`);
    }
    completed += 1;
    const sizeKb = Math.round(fs.statSync(job.outPath).size / 1024);
    console.log(`  [${completed}/${jobs.length}] ${path.basename(job.outPath)} (${sizeKb} KB)`);
  }
}

const queue = [...jobs];
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue)));
console.log(`Done. Saved ${completed} MP3 voiceover files to ${OUT_DIR}`);
