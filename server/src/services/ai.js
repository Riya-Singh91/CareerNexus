import { env } from '../config/env.js';

/**
 * Optional written coaching. Scores stay in the rules engine so a model
 * cannot invent a percentage. If the key is missing or the request fails,
 * the caller keeps the checklist suggestions and says so in the response.
 */
export async function narrativeCoaching({ text, targetRole, rulesSuggestions }) {
  if (!env.openaiKey) {
    return { narrative: 'rules', suggestions: [], strengths: [] };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${env.openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: env.openaiModel,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You coach students on resumes. Respond with JSON only. Do not invent employers, degrees, dates, or metrics that are not in the resume. Advice should be specific and usable.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              format: {
                suggestions: [{ title: 'short label', detail: 'two sentences of advice' }],
                strengths: ['short sentence'],
              },
              limits: 'Return 3 suggestions and up to 3 strengths.',
              targetRole: targetRole || 'not set',
              checklistAlreadyCovers: rulesSuggestions.map((item) => item.title),
              resume: text.slice(0, 12000),
            }),
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error(`OpenAI coaching request failed with status ${response.status}.`);
      return { narrative: 'openai-failed', suggestions: [], strengths: [] };
    }

    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(content);
    const suggestions = Array.isArray(parsed.suggestions)
      ? parsed.suggestions
          .filter((item) => item && item.title && item.detail)
          .slice(0, 4)
          .map((item) => ({
            title: String(item.title).slice(0, 80),
            detail: String(item.detail).slice(0, 500),
            source: 'openai',
          }))
      : [];
    const strengths = Array.isArray(parsed.strengths)
      ? parsed.strengths.map((item) => String(item).slice(0, 240)).slice(0, 3)
      : [];

    if (!suggestions.length) {
      return { narrative: 'openai-failed', suggestions: [], strengths: [] };
    }

    return { narrative: 'openai', suggestions, strengths };
  } catch (error) {
    console.error(`OpenAI coaching could not be used: ${error.message}`);
    return { narrative: 'openai-failed', suggestions: [], strengths: [] };
  } finally {
    clearTimeout(timer);
  }
}
