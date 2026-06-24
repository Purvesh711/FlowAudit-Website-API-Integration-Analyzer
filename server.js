import express from 'express';
import cors from 'cors';
import puppeteer from 'puppeteer';
import multer from 'multer';
import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import os from 'os';

dotenv.config();

import { analyzeHtml } from './analysisRules.js';
import { analyzeCodebase } from './codeAnalysisRules.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3001;

// Use OS temp directory instead of local uploads/ folder to prevent Vite HMR reloads
const tempDir = path.join(os.tmpdir(), 'flowaudit_uploads');
if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

const upload = multer({ dest: tempDir });

app.use(cors());
app.use(express.json());

app.post('/analyze', async (req, res) => {
  let browser = null;
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    console.log(`Analyzing (Headless Chrome): ${formattedUrl}`);

    browser = await puppeteer.launch({
      headless: "new",
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    await page.goto(formattedUrl, { waitUntil: 'networkidle0', timeout: 15000 });

    const html = await page.content();
    await browser.close();
    browser = null;

    const result = analyzeHtml(html, formattedUrl);
    console.log('Analysis complete (URL):', result.url);
    return res.json(result);

  } catch (error) {
    if (browser) await browser.close().catch(() => {});
    console.error('Error analyzing URL:', error.message);
    return res.status(500).json({ error: 'Failed to analyze URL', details: error.message });
  }
});

app.post('/analyze/code', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No zip file uploaded' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    console.log(`Analyzing Zip Codebase (AI Enabled): ${req.file.originalname}`);

    const zipPath = req.file.path;
    const extractPath = path.join(tempDir, `extracted_${req.file.filename}`);

    const zip = new AdmZip(zipPath);
    zip.extractAllTo(extractPath, true);

    const result = await analyzeCodebase(extractPath);

    fs.rm(extractPath, { recursive: true, force: true }, () => {});
    fs.unlink(zipPath, () => {});

    console.log('AI Analysis complete (Codebase)');
    return res.json(result);

  } catch (error) {
    console.error('Error analyzing codebase:', error.message);
    return res.status(500).json({ error: 'Failed to analyze codebase', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`FlowAudit MVP backend running at http://localhost:${port}`);
});
