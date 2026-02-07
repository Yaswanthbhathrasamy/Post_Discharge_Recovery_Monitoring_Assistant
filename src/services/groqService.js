
// Groq Service Integration

const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const getApiKey = () => {
    // Check localStorage first (for demo/hackathon ease of use), then env
    return localStorage.getItem('GROQ_API_KEY') || import.meta.env.VITE_GROQ_API_KEY;
};

export const generateInsight = async (patientData, context) => {
    const apiKey = getApiKey();
    if (!apiKey) {
        console.warn("Groq API Key missing");
        return {
            insight: "AI analysis requires an API Key. Please configure it in settings.",
            riskLevel: "UNKNOWN"
        };
    }

    const { entries, surgeryType, phase, baseline, alerts } = patientData;

    // Construct a concise prompt
    const recentTrend = entries.slice(-5).map(e =>
        `Time: ${new Date(e.timestamp).toLocaleTimeString()}, Pain: ${e.pain}, Act: ${e.activity}, Temp: ${e.temp}, HR: ${e.hr}`
    ).join('\n');

    const activeAlerts = alerts.map(a => `${a.type}: ${a.message}`).join(', ');

    const systemPrompt = `You are a clinical assistant analyzing post-surgical recovery data.
  Analyze the following patient data. The patient had a ${surgeryType} surgery and is in Phase ${phase} of recovery.
  
  Baseline: Pain ${baseline?.pain?.toFixed(1)}, Act ${baseline?.activity?.toFixed(0)}, Temp ${baseline?.temp?.toFixed(1)}.
  
  Task:
  1. Identify any concerning trends (e.g., rising pain, fever, low activity).
  2. Provide a 1-sentence risk assessment.
  3. Suggest a specific next step for the doctor.
  
  Do NOT diagnose. Focus on data deviations.
  Output JSON format: { "summary": "...", "risk": "Low/Medium/High", "action": "..." }`;

    const userPrompt = `Patient Data (Last 5 entries):\n${recentTrend}\n\nActive Alerts: ${activeAlerts || "None"}`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile", // Or similar model available on Groq
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 150,
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            throw new Error(`Groq API Error: ${response.statusText}`);
        }

        const data = await response.json();
        const result = JSON.parse(data.choices[0].message.content);
        return {
            insight: result.summary,
            riskLevel: result.risk,
            action: result.action
        };

    } catch (error) {
        console.error("AI Insight Failed:", error);
        return {
            insight: "Unable to generate AI insight at this time.",
            riskLevel: "Error",
            action: "Review manually"
        };
    }
};
