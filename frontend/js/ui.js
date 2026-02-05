// UI-утилиты: рендер сообщений, индикаторы, блокировки.
const chatWindow = document.querySelector("#chat-window");
const typing = document.querySelector("#typing");
const chatError = document.querySelector("#chat-error");

export function setChatError(text) {
  chatError.textContent = text || "";
}

export function clearChatWindow() {
  chatWindow.innerHTML = "";
}

export function scrollToBottom() {
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

export function renderMessage({ sender, text, createdAt }) {
  const msg = document.createElement("div");
  msg.className = `msg msg--${sender}`;

  // Безопаснее выводить текст через textContent (защита от XSS).
  msg.textContent = text;

  if (createdAt) {
    const meta = document.createElement("span");
    meta.className = "msg__meta";
    meta.textContent = new Date(createdAt).toLocaleString();
    msg.appendChild(meta);
  }

  chatWindow.appendChild(msg);
  scrollToBottom();
}

export function setTyping(isTyping) {
  typing.classList.toggle("typing--hidden", !isTyping);
}

export function setApiStatus(ok) {
  const dot = document.querySelector("#api-dot");
  const label = document.querySelector("#api-status");

  dot.classList.remove("dot--ok", "dot--bad");
  dot.classList.add(ok ? "dot--ok" : "dot--bad");
  label.textContent = ok ? "API: подключено" : "API: не подключено";
}

export function setChatControlsDisabled(disabled) {
  document.querySelector("#chat-input").disabled = disabled;
  document.querySelector("#btn-send").disabled = disabled;
  document.querySelector("#btn-clear").disabled = disabled;
}
