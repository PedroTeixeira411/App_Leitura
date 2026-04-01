import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const app = express();
const port = process.env.PORT || process.env.TTS_PORT || 8787;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '..', 'dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, provider: 'openai-tts' });
});

app.post('/api/tts', async (req, res) => {
  const {
    provider = 'openai',
    text,
    voice = 'nova',
    speed = 0.92,
    language = 'fi-FI',
    instructions,
  } = req.body ?? {};
  const apiKey = process.env.OPENAI_API_KEY;
  const elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;

  if (!text || typeof text !== 'string') {
    return res.status(400).json({ error: 'Missing text' });
  }

  try {
    if (provider === 'elevenlabs') {
      if (!elevenLabsApiKey) {
        return res.status(503).json({ error: 'ELEVENLABS_API_KEY not configured' });
      }

      const voiceId = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': elevenLabsApiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.32,
              similarity_boost: 0.92,
              style: 0.18,
              use_speaker_boost: true,
            },
            pronunciation_dictionary_locators: [],
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        return res.status(response.status).json({ error: errorText });
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(buffer);
    }

    if (!apiKey) {
      return res.status(503).json({ error: 'OPENAI_API_KEY not configured' });
    }

    const effectiveInstructions =
      typeof instructions === 'string' && instructions.trim().length > 0
        ? instructions.trim()
        : `Say only this word in native ${language} accent, naturally and fluidly. Do not spell syllables and do not add extra words.`;

    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini-tts',
        input: text,
        voice,
        speed,
        instructions: effectiveInstructions,
        format: 'mp3',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown TTS error';
    return res.status(500).json({ error: message });
  }
});

app.get('*', (_req, res, next) => {
  if (!fs.existsSync(distPath)) {
    next();
    return;
  }

  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(port, () => {
  console.log(`[tts-server] running on http://localhost:${port}`);
});
