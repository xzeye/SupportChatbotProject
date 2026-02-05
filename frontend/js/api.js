import { BASE_URL } from "./config.js";

// Все запросы к API в одном месте

async function request(path, { method = "GET", token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  // Валидация ответа и обработка ошибок (по критериям)
  let data = null;
  try {
    data = await res.json();
  } catch {
    // если сервер вернул не-JSON
  }

  if (!res.ok) {
    const msg = data?.detail || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

export async function pingApi() {
  // простой health-check через docs endpoint (не обязателен, но полезен)
  const res = await fetch(`${BASE_URL}/docs`);
  return res.ok;
}

export async function register(email, password) {
  return request("/auth/register", { method: "POST", body: { email, password } });
}

export async function login(email, password) {
  return request("/auth/login", { method: "POST", body: { email, password } });
}

export async function createSession(token) {
  return request("/chat/session", { method: "POST", token });
}

export async function sendMessage(token, sessionId, text) {
  return request("/chat/message", { method: "POST", token, body: { session_id: sessionId, text } });
}

export async function getHistory(token, sessionId) {
  return request(`/chat/history/${sessionId}`, { method: "GET", token });
}
