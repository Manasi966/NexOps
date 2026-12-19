
const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const analyzeIncident = async (incident, resource = null) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured');
  }

  const incidentDetails = {
    title: incident.title,
    description: incident.description,
    category: incident.category,
    severity: incident.severity,
    status: incident.status,
    resource: resource
      ? {
          name: resource.name,
          type: resource.type,
          status: resource.status,
          cpuUsage: resource.cpuUsage,
          memoryUsage: resource.memoryUsage,
        }
      : null,
  };

  const prompt = `
You are a cloud operations assistant.

Analyze the following incident and return practical troubleshooting suggestions.

Incident information:
${JSON.stringify(incidentDetails, null, 2)}

Return your answer in these sections:
1. Incident summary
2. Suggested severity
3. Possible causes (not confirmed facts)
4. Recommended troubleshooting steps
5. Prevention suggestions

Rules:
- Do not claim that you have confirmed the root cause.
- Do not invent logs, metrics, or infrastructure events.
- Keep recommendations practical and safe.
- Never execute infrastructure changes.
- Clearly state that a human engineer must verify suggestions.
`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      temperature: 0.3,
      maxOutputTokens: 1000,
    },
  });

  return response.text;
};

module.exports = { analyzeIncident };
