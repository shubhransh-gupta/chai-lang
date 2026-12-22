// Provider-agnostic LLM adapter for Chai (.chai)
// Supports: Anthropic (Claude), OpenAI, OpenRouter, Gemini, and Offline/Local models (Ollama, LM Studio, vLLM)

export function detectProvider(env = process.env) {
  const forced = (env.CHAI_AI_PROVIDER ?? '').trim().toLowerCase();
  if (forced) return forced;

  if (env.ANTHROPIC_API_KEY) return 'anthropic';
  if (env.OPENAI_API_KEY) return 'openai';
  if (env.OPENROUTER_API_KEY) return 'openrouter';
  if (env.GEMINI_API_KEY) return 'gemini';
  if (env.CHAI_LOCAL_LLM_URL) return 'local';
  return 'offline-fallback';
}

export async function generateWithAnyLLM(prompt, env = process.env) {
  const provider = detectProvider(env);
  if (provider === 'offline-fallback') {
    return { provider, text: null };
  }

  try {
    switch (provider) {
      case 'anthropic': {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.ANTHROPIC_API_KEY,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-20250514',
            max_tokens: 1024,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (!res.ok) return { provider, text: null };
        const data = await res.json();
        return { provider, text: data?.content?.[0]?.text ?? null };
      }

      case 'openai': {
        return {
          provider,
          text: await callOpenAICompatible(
            'https://api.openai.com/v1/chat/completions',
            env.OPENAI_API_KEY,
            env.OPENAI_MODEL ?? 'gpt-4o-mini',
            prompt
          ),
        };
      }

      case 'openrouter': {
        return {
          provider,
          text: await callOpenAICompatible(
            'https://openrouter.ai/api/v1/chat/completions',
            env.OPENROUTER_API_KEY,
            env.OPENROUTER_MODEL ?? 'openai/gpt-4o-mini',
            prompt
          ),
        };
      }

      case 'local':
      case 'ollama':
      case 'lmstudio': {
        const url = env.CHAI_LOCAL_LLM_URL ?? 'http://localhost:11434/v1/chat/completions';
        const model = env.CHAI_LOCAL_MODEL ?? 'llama3.2';
        return {
          provider,
          text: await callOpenAICompatible(url, env.CHAI_LOCAL_API_KEY ?? '', model, prompt),
        };
      }

      case 'gemini': {
        const model = env.GEMINI_MODEL ?? 'gemini-2.5-flash';
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        if (!res.ok) return { provider, text: null };
        const data = await res.json();
        return { provider, text: data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null };
      }

      default:
        return { provider: 'offline-fallback', text: null };
    }
  } catch {
    return { provider, text: null };
  }
}

async function callOpenAICompatible(url, apiKey, model, prompt) {
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? null;
}
