const express = require('express');
const router = express.Router();

// Add language mapping
const languageMap = {
    en: 'english',
    hi: 'hindi',
    ta: 'tamil',
    gu: 'gujarati',
    te: 'telugu'
};

router.post('/analyze', async (req, res) => {
    try {
        const { appName, policyText, language = 'en' } = req.body;
        console.log('Received language from frontend:', language);

        // Convert language code to full language name
        const targetLanguage = languageMap[language.toLowerCase()] || 'english';
        console.log('Mapped language for Gemini:', targetLanguage);

        // Make sure we have both required parameters
        if (!policyText || !appName) {
            return res.status(400).json({ 
                error: 'Missing required parameters: policyText or appName' 
            });
        }

        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash-lite",
            generationConfig: { maxOutputTokens: 8192 }
        });

        const prompt = `You are an AI-powered Legal Assistant analyzing the privacy policy/terms for ${appName}.

IMPORTANT: You MUST provide your ENTIRE response in ${targetLanguage} language.

Analyze the following privacy policy and provide a detailed report in this EXACT JSON format:
{
    "summary": "A comprehensive summary of the policy",
    "keyHighlights": ["Key point 1", "Key point 2", ...],
    "positives": ["Positive aspect 1", "Positive aspect 2", ...],
    "negatives": ["Negative aspect 1", "Negative aspect 2", ...],
    "recommendation": "Overall recommendation",
    "policyScore": number between 0-100
}

Remember:
1. ALL text content MUST be in ${targetLanguage}
2. Response MUST be a valid JSON object
3. Keep the field names in English but translate ALL content
4. Ensure the response can be parsed by JSON.parse()

Policy to analyze:
${policyText}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = await response.text();

        try {
            const parsedResponse = JSON.parse(text);
            res.json(parsedResponse);
        } catch (parseError) {
            console.error('Error parsing Gemini response:', parseError);
            const formattedResponse = {
                summary: text,
                keyHighlights: [],
                positives: [],
                negatives: [],
                recommendation: '',
                policyScore: 0
            };
            res.json(formattedResponse);
        }

        } catch (error) {
        console.error('Analysis error:', error);
        console.error(error.stack);
        res.status(500).json({ error: 'Failed to analyze policy' });
    }
});

module.exports = router;