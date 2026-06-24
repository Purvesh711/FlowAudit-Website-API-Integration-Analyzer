import fs from 'fs';
import path from 'path';
import axios from 'axios';

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    if (file === 'node_modules' || file === '.git' || file === 'build' || file === 'dist' || file === '.next') {
      return;
    }

    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (['.js', '.jsx', '.ts', '.tsx', '.html'].includes(ext)) {
        arrayOfFiles.push(fullPath);
      }
    }
  });

  return arrayOfFiles;
}

export async function analyzeCodebase(extractedPath) {
  const files = getAllFiles(extractedPath);
  
  const fileScores = files.map(filePath => {
    const content = fs.readFileSync(filePath, 'utf-8');
    const relativePath = path.relative(extractedPath, filePath);
    
    let score = 0;
    const keywords = ['form', 'submit', 'login', 'checkout', 'buy', 'pay', 'course', 'blog', 'contact', 'whatsapp', 'fetch', 'axios', 'api'];
    
    keywords.forEach(kw => {
      const regex = new RegExp(kw, 'gi');
      score += (content.match(regex) || []).length;
    });

    return { filePath, relativePath, content, score };
  });

  const topFiles = fileScores
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  if (topFiles.length === 0) {
    return { url: 'Codebase Upload', forms: 0, inputs: 0, buttons: 0, links: 0, recommendations: [] };
  }

  const promptText = `
    You are an expert Solutions Architect auditing a frontend codebase.
    Review the following source code files and identify where dynamic data or API integrations are needed.
    
    Look for things like:
    - Forms that need an Email API (SendGrid) or CRM
    - Authentication flows (Auth0, Firebase)
    - Payments (Stripe)
    - Dynamic content like Courses, Blogs, or Products that need a Headless CMS
    - Contact/Messaging buttons (WhatsApp, Twilio)
    
    Return a strictly formatted JSON object matching this interface:
    {
      "forms": number,
      "inputs": number,
      "buttons": number,
      "links": number,
      "recommendations": [
        {
          "element": "File: filepath",
          "suggestion": "string",
          "reason": "string"
        }
      ]
    }
    
    Here is the source code:
    ${topFiles.map(f => `--- FILE: ${f.relativePath} ---\n${f.content}\n\n`).join('')}
  `;

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        }
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    let rawText = response.data.candidates[0].content.parts[0].text;
    
    // Clean up any potential markdown code blocks returned by Gemini
    if (rawText.startsWith('```json')) {
      rawText = rawText.replace(/^```json\\n/, '').replace(/\\n```$/, '');
    }

    const aiResult = JSON.parse(rawText);
    
    // Defensive checks to prevent React frontend crashes
    aiResult.forms = typeof aiResult.forms === 'number' ? aiResult.forms : 0;
    aiResult.inputs = typeof aiResult.inputs === 'number' ? aiResult.inputs : 0;
    aiResult.buttons = typeof aiResult.buttons === 'number' ? aiResult.buttons : 0;
    aiResult.links = typeof aiResult.links === 'number' ? aiResult.links : 0;
    aiResult.recommendations = Array.isArray(aiResult.recommendations) ? aiResult.recommendations : [];
    
    aiResult.url = 'Codebase Upload (AI Powered)';
    
    console.log("SENDING THIS TO FRONTEND:", JSON.stringify(aiResult, null, 2));
    
    return aiResult;
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    throw new Error("Failed to analyze codebase with AI.");
  }
}
