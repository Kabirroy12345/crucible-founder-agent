import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { PROVIDER_CATALOG } from './llmProviders.js';
import { FOUNDER_PRESETS } from './presets.js';
import {
  getSession,
  startHarvestStage,
  submitCheckpoint1AndRedTeam,
  submitCheckpoint2AndCompile,
} from './agentPipeline.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 8787);

app.use(cors());
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(express.json({ limit: '512kb' }));
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }
  next(err);
});

function formatError(err: unknown): { status: number; message: string } {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join(' · ');
    return { status: 400, message: `Validation error: ${details}` };
  }
  if (err instanceof Error) {
    const isClientRule =
      err.message.includes('Human Gate Rule') ||
      err.message.includes('Session not found') ||
      err.message.includes('Invalid state transition') ||
      err.message.includes('Missing');
    return { status: isClientRule ? 400 : 502, message: err.message };
  }
  return { status: 500, message: 'Unexpected internal server error' };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'crucible-ai-founders-agent',
    equalAccessPolicy: '100% free-tier / open-weight models only',
    envConfigured: {
      geminiFree: Boolean(process.env.GEMINI_API_KEY),
      groqFree: Boolean(process.env.GROQ_API_KEY),
      mistralFree: Boolean(process.env.MISTRAL_API_KEY),
      huggingfaceFree: Boolean(process.env.HF_API_KEY),
      openrouterFree: Boolean(process.env.OPENROUTER_API_KEY),
      ollamaLocal: true,
    },
  });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    providers: Object.values(PROVIDER_CATALOG),
    presets: FOUNDER_PRESETS,
    envConfigured: {
      'gemini-free': Boolean(process.env.GEMINI_API_KEY),
      'groq-free': Boolean(process.env.GROQ_API_KEY),
      'mistral-free': Boolean(process.env.MISTRAL_API_KEY),
      'huggingface-free': Boolean(process.env.HF_API_KEY),
      'openrouter-free': Boolean(process.env.OPENROUTER_API_KEY),
      'ollama-local': true,
      sandbox: true,
    },
  });
});

app.post('/api/sessions/harvest', async (req, res) => {
  try {
    const { input, providerConfig } = req.body ?? {};
    const session = await startHarvestStage(input, providerConfig);
    res.json({ session });
  } catch (err) {
    const { status, message } = formatError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/sessions/:id/checkpoint1', async (req, res) => {
  try {
    const { decision, providerConfig } = req.body ?? {};
    const session = await submitCheckpoint1AndRedTeam(req.params.id, decision, providerConfig);
    res.json({ session });
  } catch (err) {
    const { status, message } = formatError(err);
    res.status(status).json({ error: message });
  }
});

app.post('/api/sessions/:id/checkpoint2', async (req, res) => {
  try {
    const { decision, providerConfig } = req.body ?? {};
    const session = await submitCheckpoint2AndCompile(req.params.id, decision, providerConfig);
    res.json({ session });
  } catch (err) {
    const { status, message } = formatError(err);
    res.status(status).json({ error: message });
  }
});

app.get('/api/sessions/:id', (req, res) => {
  const session = getSession(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }
  res.json({ session });
});

// Serve built React SPA in production
const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

export { app };

// Only listen when run directly (not imported by Vitest)
const isMainModule =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  app.listen(PORT, () => {
    console.log(`[Crucible API] Running on http://localhost:${PORT} (Equal Access Free AI Mode)`);
  });
}
