import Analysis from './models/Analysis.js';
import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import connectDB from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// API endpoint for analyzing policy
// Add at the top with other constants
const languageMap = {
  'gu': 'gujarati',
  'hi': 'hindi',
  'ta': 'tamil',
  'te': 'telugu',
  'en': 'english'
};

app.post('/api/analyze', async (req, res) => {
  try {
    const { appName, policyText, language = 'en' } = req.body;  // Default to 'en' if language is not provided
    const mappedLanguage = languageMap[language.toLowerCase()] || language;
    console.log('Analyze request:', { appName, language: mappedLanguage });
    
    console.log('Initializing model for generation');
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      generationConfig: { maxOutputTokens: 8192 }
    });
    console.log('Model initialized');
    
    // Remove console.log statements
    
    const prompt = `You are an AI-powered Legal Assistant analyzing the privacy policy/terms for ${appName}.

⚠️ LANGUAGE REQUIREMENT:
You MUST provide ALL content in ${mappedLanguage} language, including:
- Summary
- Key Highlights
- Positives and Negatives
- Recommendations
- Risk Explanations
- User Impact Descriptions

⚠️ IMPORTANT CHECK:
1. If you think that you are provided a link then it MUST be a link to the actual policy so go read whole page and do other work. 
2. If the link is not a policy link then you MUST NOT analyze it and give an output saying "Give the policy link only" in ${mappedLanguage}.
⚠️ CRITICAL INSTRUCTIONS:
1. NEVER use placeholder text
2. Use actual quotes from the policy after changing it to ${mappedLanguage}
3. Translate all explanations and analysis into ${mappedLanguage}

📄 OUTPUT FORMAT:
Provide a single valid JSON object with all text in ${mappedLanguage}.

// First instance
📄 OUTPUT FORMAT:
1. Your entire response MUST be a single valid JSON object in ${mappedLanguage} language...
2. Your entire response MUST be a single valid JSON object. Do NOT include any markdown...



🧠 PROCESS FLOW:
1. Read and understand the policy text
2. Translate and analyze everything into ${mappedLanguage}
3. Ensure all responses including key_highlights, positives, negatives, and recommendations are in ${mappedLanguage}

You are STRICTLY FORBIDDEN from using placeholder text like "Original clause text here" or "Simplified explanation here". You MUST use actual, quoted content from the provided policy.

📄 OUTPUT FORMAT:
Your entire response MUST be a single valid JSON object. Do NOT include any markdown, explanations, or extra text outside this JSON. Use only double quotes for all string values, and do NOT include trailing commas.

🧠 PROCESS FLOW:
1. Carefully read the entire input policy text.
2. Identify and extract specific clauses that are relevant.
3. For each clause, do the following:
   - Quote it directly.
   - Explain it clearly in everyday language.
   - Assess its impact on users.

📌 FOCUS AREAS:
- Data Collection: What user data is collected and how?
- Data Sharing: Who has access to this data?
- User Rights: What control do users have over their data?
- Privacy Controls: What actual options are offered?
- Data Retention: How long is the data stored?

🛡️ RISK EVALUATION GUIDE (UPDATED):
- "low": The policy clearly limits data collection to essential data only (e.g., phone number), explicitly states that no tracking or analytics are used, ensures end-to-end encryption, and commits to never sharing data with third parties. User consent is obtained, and users have strong control over their data.
- "medium": The policy includes cookies, analytics, or vague third-party integrations that are not strictly necessary, or lacks clarity in user control.
- "high": The policy allows behavioral tracking, location data collection, automatic data sharing with third parties, personalized ads, or lacks user consent and privacy controls.

📊 SCORING CALIBRATION (ENFORCED):
Before assigning numeric scores, compare the policy to known reference types:

- Apps like **Signal** or **Threema** (privacy-first):  
  - Score: 80–85  
  - Requirements:
    - Explicit end-to-end encryption
    - Zero third-party data sharing
    - No tracking or profiling
    - Full user control over data

- Apps like **Telegram** (privacy-medium):  
  - Score: 68–75  
  - Characteristics:
    - Optional encryption features
    - Limited analytics
    - Some third-party integrations
    - Clear user controls

- Apps like **Instagram/Facebook** (privacy-invasive):  
  - Score: 35–45  
  - Characteristics:
    - Extensive data collection
    - Behavioral tracking
    - Third-party sharing
    - Advertising networks
    - Limited user control
  - Component Scores:
    - Compliance: 40-45
    - User Control: 35-45
    - Simplicity: 40-45
    - Transparency: 40-45

🎯 SCORING AND RISK LEVEL RULES:
1. Risk Level Assignment (based on final policy score):
   - 76-100: "low risk"
   - 51-75: "medium risk"
   - 0-50: "high risk"

2. Policy Score Caps:
   - Data-intensive apps MUST NOT score above 45
   - Presence of these features caps score at 45:
     - Behavioral tracking
     - Extensive third-party sharing
     - Ad targeting
     - Location tracking
     - Cross-platform data combining

3. Risk Level Determination:
   - MUST be based on final policy score
   - Use these exact thresholds:
     - policy score ≥ 76: set overall_risk_level to "low"
     - policy score 51-75: set overall_risk_level to "medium"
     - policy score ≤ 50: set overall_risk_level to "high"

4. Apps or websites like **Open AI** or **Gemeni** MUST be checked thouroughly before analysis on these basis:
    - If the app/website takes or stores users information or whatever user imputs, then it MUST be scored in the range of "low".

5. Well-written but invasive policies must not score higher than privacy-focused ones


🧾 REQUIRED JSON STRUCTURE:
{
  "summary": "A 2-3 sentence summary of the key points in this specific policy.",
  "positives": [
    "Each item MUST quote a positive clause from the actual policy and explain why it benefits users."
  ],
  "negatives": [
    "Each item MUST quote a concerning clause and explain clearly why it's problematic."
  ],
  "keyHighlights": [
    {
      "title": "Section title based on clause topic (e.g., 'Data Sharing With Third Parties')",
      "description": "Paraphrase what this clause means in plain English.",
      "type": "positive" | "negative" | "neutral",
      "riskLevel": "low" | "medium" | "high",
      "riskExplanation": "Explain the risk based on policy content.",
      "originalClauseExcerpt": "Direct copy-paste from policy.",
      "userImpact": "Explain how this clause affects users in real-life usage."
    }
  ],
  "recommendation": {
    "overall_risk_level": "low" | "medium" | "high",
    "summary": "Concise summary of concerns and positives.",
    "action_items": [
      "List 2-4 specific actions users should take, based on THIS policy's content."
    ],
    "alternatives": [
      "Suggest safer alternatives (if any high-risk items are present)."
    ]
  },
  "policyScores": {
    "transparency": number (0-100),
    "control": number (0-100),
    "simplicity": number (0-100),
    "compliance": number (0-100),
    "riskLevel": number (0-100),    // Higher = safer
    "policyScore": number (0-100)   // Higher = more private
  }
}

🔍 INPUT POLICY TEXT:
${policyText}
`;
// Fix the generateContent call
    console.log('Sending prompt to model (length:', prompt.length, ')');
    const result = await model.generateContent({
  contents: [{ role: 'user', parts: [{ text: prompt }, { text: policyText }] }]
});
    console.log('Generation call returned');
    const response = await result.response;
    let text = await response.text();
    console.log('Model response length:', text.length);

const jsonStartIndex = text.indexOf('{');
const jsonEndIndex = text.lastIndexOf('}');

if (jsonStartIndex !== -1 && jsonEndIndex !== -1 && jsonEndIndex > jsonStartIndex) {
  text = text.substring(jsonStartIndex, jsonEndIndex + 1);
}

// Add language validation in response processing
  try {
    const parsedResponse = JSON.parse(text);

    // Transform keyHighlights to key_highlights if needed
    if (parsedResponse.keyHighlights && !parsedResponse.key_highlights) {
      parsedResponse.key_highlights = parsedResponse.keyHighlights;
      delete parsedResponse.keyHighlights;
    }

    // Add language validation
    parsedResponse.language = language; // Track which language was used

    // Enforce risk level based on policy score (guarded)
    const policyScore = parsedResponse?.policyScores?.policyScore;
    if (typeof policyScore === 'number') {
      if (policyScore >= 76) {
        if (!parsedResponse.recommendation) parsedResponse.recommendation = {};
        parsedResponse.recommendation.overall_risk_level = "low";
      } else if (policyScore >= 51) {
        if (!parsedResponse.recommendation) parsedResponse.recommendation = {};
        parsedResponse.recommendation.overall_risk_level = "medium";
      } else {
        if (!parsedResponse.recommendation) parsedResponse.recommendation = {};
        parsedResponse.recommendation.overall_risk_level = "high";
      }
    }

    res.json(parsedResponse);
  } catch (parseError) {
    console.error('Error parsing Gemini response as JSON:', parseError);

    const fallbackResponse = {
      summary: "The AI response could not be properly formatted as JSON",
      positives: [],
      negatives: [],
      key_highlights: [], // Changed from keyHighlights to key_highlights
      recommendation: {
        overall_risk_level: "medium",
        summary: "Could not analyze the policy due to formatting issues",
        action_items: ["Try submitting the policy again with clearer formatting"],
        alternatives: []
      }
    };

    res.json(fallbackResponse);
  }

} catch (error) {
  // Always log the error stack for diagnosis
  console.error('Analysis error:', error);
  console.error(error.stack);
  // Return the real error message for debugging (remove in production)
  res.status(500).json({ error: error.message || 'Failed to analyze policy' });
}
});

// Retrieve all analyses
app.get('/api/analyses', async (req, res) => {
  try {
    const { userId } = req.query;  // Get userId from query params
    const analyses = await Analysis.find({ userId }).sort({ analysisDate: -1 });
    res.json(analyses);
  } catch (error) {
    console.error('Error fetching analyses:', error);
    res.status(500).json({ error: 'Failed to fetch analyses' });
  }
});

app.delete('/api/analyses', async (req, res) => {
  try {
    // Delete all documents from the analyses collection
    await Analysis.deleteMany({});
    res.status(200).json({ message: 'All analyses deleted successfully' });
  } catch (error) {
    console.error('Error deleting analyses:', error);
    res.status(500).json({ error: 'Failed to delete analyses' });
  }
});

// Delete single analysis
app.delete('/api/analyses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Analysis.findByIdAndDelete(id);
    res.status(200).json({ message: 'Analysis deleted successfully' });
  } catch (error) {
    console.error('Error deleting analysis:', error);
    res.status(500).json({ error: 'Failed to delete analysis' });
  }
});

// ... existing code ...

// Store analysis
app.post('/api/store-analysis', async (req, res) => {
  try {
    const { appName, fullAnalysis, userId, language } = req.body;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      generationConfig: { maxOutputTokens: 8192 }
    });
    const mappedLanguage = req.body.language || 'en';
    const briefSummaryPrompt = `Create a very brief, bullet-point summary of this privacy policy analysis in ${mappedLanguage}. Focus on the most important points only. Keep it under 250 characters. Here's the full analysis: ${JSON.stringify(fullAnalysis)}`;

    const result = await model.generateContent(briefSummaryPrompt);
    const briefSummary = await result.response.text();

    const analysis = new Analysis({
      userId,
      appName,
      fullAnalysis,
      briefSummary,
      riskLevel: fullAnalysis.recommendation.overall_risk_level,
      keyPoints: fullAnalysis.key_highlights.map(highlight => highlight.title)
    });

    await analysis.save();
    res.json(analysis);
  } catch (error) {
    console.error('Error storing analysis:', error);
    res.status(500).json({ error: 'Failed to store analysis' });
  }
});

app.post('/api/enhance-summary', async (req, res) => {
  try {
    const { language = 'en' } = req.body;
    const mappedLanguage = languageMap[language.toLowerCase()] || 'english';
    
    const { originalSummary, positives, negatives, key_highlights, recommendation } = req.body;

    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-lite",
      generationConfig: { maxOutputTokens: 8192 }
    });
    const enhancementPrompt = `Based on this privacy policy analysis:
IMPORTANT NOTE:
1) You MUST provide ALL content in ${mappedLanguage} language.
2) All responses MUST be in JSON format.
3) DO NOT include any markdown formatting, code blocks, or backticks.
4) Return ONLY the raw JSON object.

Original Summary: ${originalSummary}
Positives: ${JSON.stringify(positives)}
Negatives: ${JSON.stringify(negatives)}
Key Highlights: ${JSON.stringify(key_highlights)}
Recommendation: ${JSON.stringify(recommendation)}

Generate a response in this exact JSON format:
{
  "highlights": [
    "3-5 key points that users should know, each under 100 characters"
  ],
  "recommendations": [
    "3-5 specific actions users should take, based on the analysis"
  ]
}

IMPORTANT: ALL content MUST be in ${mappedLanguage} language. Return ONLY the JSON object.`;

    const result = await model.generateContent(enhancementPrompt);
    let text = (await result.response.text()).trim();
    
    // Remove any markdown formatting if present
    if (text.startsWith('```')) {
      text = text.replace(/^```json\n/, '').replace(/\n```$/, '');
    }
    
    const jsonData = JSON.parse(text);
    res.json(jsonData);
  } catch (error) {
    console.error('Error enhancing summary:', error);
    res.status(500).json({ error: 'Failed to enhance summary' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});



