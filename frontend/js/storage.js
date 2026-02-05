// В этом модуле вся работа с localStorage (по критериям задания).
const KEY_TOKEN = "support_chat_token";
const KEY_SESSION = "support_chat_session_id";
const KEY_MESSAGES = "support_chat_messages";

export function saveToken(token) {
  localStorage.setItem(KEY_TOKEN, token);
}

export function loadToken() {
  return localStorage.getItem(KEY_TOKEN);
}

export function clearToken() {
  localStorage.removeItem(KEY_TOKEN);
}

export function saveSessionId(sessionId) {
  localStorage.setItem(KEY_SESSION, String(sessionId));
}

export function loadSessionId() {
  const v = localStorage.getItem(KEY_SESSION);
  return v ? Number(v) : null;
}

export function clearSessionId() {
  localStorage.removeItem(KEY_SESSION);
}

export function saveMessages(messages) {
  localStorage.setItem(KEY_MESSAGES, JSON.stringify(messages));
}

export function loadMessages() {
  try {
    const raw = localStorage.getItem(KEY_MESSAGES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearMessages() {
  localStorage.removeItem(KEY_MESSAGES);
}
