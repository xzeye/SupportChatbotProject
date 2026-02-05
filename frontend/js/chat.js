import { createSession, sendMessage, getHistory } from "./api.js";
import { loadToken, loadSessionId, saveSessionId, loadMessages, saveMessages } from "./storage.js";
import { renderMessage, setTyping, setChatControlsDisabled, setChatError } from "./ui.js";

// Здесь основная логика чата (соответствует требованиям: Enter, typing, блокировка).

let messages = loadMessages(); // localStorage
let sessionId = loadSessionId();

export function addSystemMessage(text) {
  // Системное сообщение (не отправляется на сервер). Используем для контекста/подсказок.
  const msg = { sender: "system", text: String(text || ""), createdAt: new Date().toISOString() };
  messages.push(msg);
  saveMessages(messages);
  renderMessage(msg);
}


export function restoreChatFromLocalStorage() {
  // Восстановление сообщений после перезагрузки страницы (localStorage по критериям).
  for (const m of messages) {
    renderMessage(m);
  }
}

export async function ensureSession() {
  const token = loadToken();
  if (!token) return null;

  if (sessionId) return sessionId;

  const res = await createSession(token);
  sessionId = res.session_id;
  saveSessionId(sessionId);
  return sessionId;
}

export async function syncHistoryFromServer() {
  const token = loadToken();
  if (!token || !sessionId) return;

  const res = await getHistory(token, sessionId);
  // Сохраняем в localStorage, чтобы UI был быстрый
  messages = res.messages.map(m => ({
    sender: m.sender,
    text: m.text,
    createdAt: m.created_at
  }));
  saveMessages(messages);
}

export async function handleSend(text) {
  const token = loadToken();
  if (!token) {
    setChatError("Сначала выполните вход.");
    return;
  }
  if (!sessionId) {
    setChatError("Не создана сессия. Попробуйте обновить страницу.");
    return;
  }

  const clean = (text || "").trim();
  if (!clean) {
    setChatError("Сообщение не должно быть пустым.");
    return;
  }

  setChatError("");

  // 1) Добавляем сообщение пользователя сразу
  const userMsg = { sender: "user", text: clean, createdAt: new Date().toISOString() };
  messages.push(userMsg);
  saveMessages(messages);
  renderMessage(userMsg);

  // 2) Показываем "бот печатает" и блокируем ввод (по критериям)
  setChatControlsDisabled(true);
  setTyping(true);

  try {
    // имитация задержки ответа (чтобы "typing" был заметен)
    await new Promise(r => setTimeout(r, 800));

    const res = await sendMessage(token, sessionId, clean);

    const botMsg = { sender: "bot", text: res.reply, createdAt: new Date().toISOString() };
    messages.push(botMsg);
    saveMessages(messages);
    renderMessage(botMsg);
  } catch (e) {
    setChatError(`Ошибка: ${e.message}`);
  } finally {
    setTyping(false);
    setChatControlsDisabled(false);
  }
}