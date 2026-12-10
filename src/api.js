export const STORAGE_KEY = 'quiz_builder_server_url';
export const DEFAULT_SERVER_URL = 'http://localhost:8000';

export function normalizeBaseUrl(rawUrl) {
  const value = String(rawUrl ?? '').trim();
  if (!value) {
    return DEFAULT_SERVER_URL;
  }
  return value.replace(/\/+$/, '');
}

export function getSavedServerUrl(storage = globalThis.localStorage) {
  try {
    const saved = storage?.getItem(STORAGE_KEY);
    return normalizeBaseUrl(saved || DEFAULT_SERVER_URL);
  } catch {
    return DEFAULT_SERVER_URL;
  }
}

export function saveServerUrl(rawUrl, storage = globalThis.localStorage) {
  const normalized = normalizeBaseUrl(rawUrl);
  storage?.setItem(STORAGE_KEY, normalized);
  return normalized;
}

async function requestJson(baseUrl, path, options = {}, fetchFn = globalThis.fetch) {
  const url = `${normalizeBaseUrl(baseUrl)}${path}`;
  const response = await fetchFn(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}${text ? `: ${text}` : ''}`);
  }

  return response.json();
}

export function checkHealth(baseUrl, fetchFn = globalThis.fetch) {
  return requestJson(baseUrl, '/health', { method: 'GET' }, fetchFn);
}

export function listQuizzes(baseUrl, fetchFn = globalThis.fetch) {
  return requestJson(baseUrl, '/quizzes', { method: 'GET' }, fetchFn);
}

export function getQuiz(baseUrl, quizId, fetchFn = globalThis.fetch) {
  return requestJson(baseUrl, `/quizzes/${encodeURIComponent(quizId)}`, { method: 'GET' }, fetchFn);
}

export function createQuiz(baseUrl, payload, fetchFn = globalThis.fetch) {
  return requestJson(
    baseUrl,
    '/quizzes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    fetchFn,
  );
}

export function submitQuiz(baseUrl, quizId, answers, fetchFn = globalThis.fetch) {
  return requestJson(
    baseUrl,
    `/quizzes/${encodeURIComponent(quizId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ answers }),
    },
    fetchFn,
  );
}