import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// Shared server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Robust model invocation with fallback and retries
async function callGeminiWithFallback(prompt: string, systemInstruction: string) {
  const modelsToTry = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
          },
        });
        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Call failed for model ${model} (attempt ${attempt + 1}):`, err?.message || err);
        // Exponential backoff
        await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
      }
    }
  }

  throw lastError || new Error('Failed to generate response after trying models.');
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Welcome to LegalEase AI Legal Document Generator API',
    timestamp: new Date().toISOString(),
  });
});

// Helper to sanitize incoming and generated text
function sanitizeText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\r\n/g, '\n')
    .trim();
}

// POST /api/generate - generate legal document
app.post('/api/generate', async (req, res) => {
  try {
    const {
      document_type,
      parties,
      terms,
      dates,
      jurisdiction,
      company_name,
      additional_instructions,
    } = req.body;

    if (!document_type || !parties) {
      return res.status(400).json({
        error: 'Missing required parameters: document_type and parties are required.',
      });
    }

    const cleanDocType = sanitizeText(document_type);
    const cleanParties = sanitizeText(parties);
    const cleanTerms = sanitizeText(terms || '');
    const cleanDate = sanitizeText(dates || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    const cleanJurisdiction = sanitizeText(jurisdiction || 'State of California, USA');
    const cleanCompany = sanitizeText(company_name || 'LegalEase Generated');

    const prompt = `Generate a comprehensive, legally sound, and professionally drafted legal document.

Document Specifications:
- Document Type: ${cleanDocType}
- Effective Date: ${cleanDate}
- Involved Parties: ${cleanParties}
- Terms & Conditions / Clauses to Incorporate:
${cleanTerms ? cleanTerms.split(';').map(t => `- ${t.trim()}`).filter(Boolean).join('\n') : 'Standard customary terms for this document type'}
- Governing Law & Jurisdiction: ${cleanJurisdiction}
${cleanCompany ? `- Sponsoring Entity/Brand: ${cleanCompany}` : ''}
${additional_instructions ? `- Special Notes/Instructions: ${additional_instructions}` : ''}

Drafting Requirements:
1. Title: Provide a bold title at the very top (e.g., "## ${cleanDocType}").
2. Preamble: Detail the exact effective date and full identification of all involved parties, their designated roles (e.g. "Service Provider", "Client", "Disclosing Party", "Receiving Party", "Landlord", "Tenant"), and placeholders for addresses if not specified.
3. Recitals: Include standard "WITNESSETH" or "WHEREAS" clauses explaining the intent and background of the agreement.
4. Operative Provisions / Numbered Sections:
   - Break down every key obligation, scope of work, deliverable, or lease terms into clearly numbered sections (e.g., "1. Services", "2. Term and Termination", "3. Payment and Fees", "4. Confidentiality", "5. Intellectual Property Rights", etc.).
   - Faithfully implement all user-specified terms & conditions into their respective sections.
   - Include standard legal boilerplate clauses: Warranties, Limitation of Liability, Indemnification, Independent Contractor Status, Dispute Resolution / Governing Law, Severability, Amendments, and Entire Agreement.
5. In Witness Whereof: Formal concluding statement.
6. Execution / Signature Blocks: Provide side-by-side or distinct formal signature lines for each party including:
   - Party Name / Entity
   - Authorized Signature: _________________________
   - Printed Name: _________________________
   - Title: _________________________
   - Date: _________________________
7. Footer: "LegalEase Doc | contact@legalease.com | All Rights Reserved."

Do NOT include conversational chatter, introductory greetings, markdown code block wrappers (\`\`\`markdown or \`\`\`), or disclaimers before the title. Start immediately with the document title.`;

    const rawText = await callGeminiWithFallback(
      prompt,
      'You are a senior legal document drafting attorney. Draft professional, comprehensive, and strictly structured legal documents with clean formatting, standard legal clauses, and formal signature blocks.'
    );

    const generatedText = sanitizeText(rawText || '');

    res.json({
      document: generatedText,
      document_type: cleanDocType,
      parties: cleanParties,
      effective_date: cleanDate,
    });
  } catch (error: any) {
    console.error('Error generating document:', error);
    res.status(500).json({
      error: error?.message || 'Failed to generate legal document. Please check inputs and try again.',
    });
  }
});

// POST /api/analyze - summarize & explain legal terms in plain English
app.post('/api/analyze', async (req, res) => {
  try {
    const { document_text } = req.body;
    if (!document_text) {
      return res.status(400).json({ error: 'document_text is required.' });
    }

    const prompt = `Analyze this legal document and provide an accessible summary for non-lawyers:
1. Executive Summary (2-3 sentences explaining what this contract does)
2. Key Obligations & Rights (Bullet list of what each party must and must not do)
3. Critical Deadlines, Fees & Payment terms
4. Termination & Breach conditions
5. Potential Risks or Clauses to pay attention to

Document Text:
${document_text.slice(0, 12000)}`;

    const rawText = await callGeminiWithFallback(
      prompt,
      'You are a legal analyst helping entrepreneurs and individuals understand contracts in plain, simple English.'
    );

    res.json({
      analysis: sanitizeText(rawText || ''),
    });
  } catch (error: any) {
    console.error('Error analyzing document:', error);
    res.status(500).json({
      error: error?.message || 'Failed to analyze document.',
    });
  }
});

// Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`LegalEase Server running at http://localhost:${PORT}`);
  });
}

startServer();
