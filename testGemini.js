import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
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
    --- FILE: app.js ---
    <form><input /><button>Submit</button></form>
  `;

  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=\${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        }
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const rawText = response.data.candidates[0].content.parts[0].text;
    console.log("RAW TEXT RECEIVED:");
    console.log(rawText);
    
    const aiResult = JSON.parse(rawText);
    console.log("SUCCESSFULLY PARSED!");
  } catch (error) {
    console.error("ERROR:", error.response?.data || error.message);
  }
}
test();
