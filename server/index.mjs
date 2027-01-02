import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { createApp } from './app.mjs';
import { MODELS } from './config.mjs';

const PORT = Number(process.env.PORT || 3001);
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
const hasMapsKey = Boolean(process.env.GOOGLE_MAPS_API_KEY && process.env.GOOGLE_MAPS_API_KEY.trim().length > 10);

const app = createApp();

// Optional single-container static serving for Cloud Run / Render deployment
const distDir = path.join(process.cwd(), 'dist');
if (process.env.SERVE_STATIC === 'true' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `ClearAlert server on http://localhost:${PORT} (text: ${MODELS.text}, decision: ${MODELS.decision}, tts: ${MODELS.ttsPrimary}, Gemini: ${hasGeminiKey}, Google Maps: ${hasMapsKey})`
  );
});
