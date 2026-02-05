import { pingApi } from "./api.js";
import { loadToken, loadMessages, clearMessages, clearSessionId, saveMessages } from "./storage.js";
import { setApiStatus, setChatControlsDisabled, setChatError, clearChatWindow } from "./ui.js";
import { initAuth } from "./auth.js";
import { restoreChatFromLocalStorage, ensureSession, handleSend, syncHistoryFromServer, addSystemMessage } from "./chat.js";

// Точка входа (ES modules по критериям).

const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const btnClear = document.querySelector("#btn-clear");

const btnBack = document.querySelector("#btn-back");
const contextBar = document.querySelector("#context-bar");
const contextText = document.querySelector("#context-text");
const btnUseContext = document.querySelector("#btn-use-context");
const btnClearContext = document.querySelector("#btn-clear-context");
const quickActions = document.querySelector("#quick-actions");

const KEY_SEL_MODEL = "selectedCarModel";
const KEY_SEL_ID = "selectedCarInventoryId";
const KEY_CONTEXT_BANNER = "support_chat_context_banner";
let contextUxInitialized = false;

// Обновляет панель контекста в UI (выбранная модель/ID из localStorage).
function renderContextBar() {
  const model = localStorage.getItem(KEY_SEL_MODEL);
  const invId = localStorage.getItem(KEY_SEL_ID);

  if (!contextBar || !contextText) return;

  if (model) {
    contextText.textContent = `Контекст: выбрана модель «${model}»${invId ? ` (ID: ${invId})` : ""}`;
    btnUseContext && (btnUseContext.disabled = false);
    btnClearContext && (btnClearContext.disabled = false);
  } else {
    contextText.textContent = "Контекст: не выбран (можно выбрать авто на главной странице)";
    btnUseContext && (btnUseContext.disabled = true);
    btnClearContext && (btnClearContext.disabled = true);
  }
}

/**
 * Добавляет одно “системное” сообщение, когда пользователь пришёл с выбранной моделью.
 * Чтобы не дублировать его при обновлении страницы — используем ключ-флаг.
 */
function ensureContextBannerOnce() {
  const model = localStorage.getItem(KEY_SEL_MODEL);
  if (!model) return;

  const already = localStorage.getItem(KEY_CONTEXT_BANNER);
  if (already === model) return;

  addSystemMessage(`Вы выбрали модель: ${model}. Я могу подсказать по наличию, характеристикам и шагам оформления заявки/заказа.`);
  localStorage.setItem(KEY_CONTEXT_BANNER, model);
}

function initContextUx() {
  if (contextUxInitialized) {
    renderContextBar();
    ensureContextBannerOnce();
    return;
  }
  contextUxInitialized = true;
  // Кнопка “назад”
  if (btnBack) {
    btnBack.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  // Кнопка “использовать контекст”: подставляет текст и сразу отправляет
  if (btnUseContext) {
    btnUseContext.addEventListener("click", async () => {
      const model = localStorage.getItem(KEY_SEL_MODEL);
      const invId = localStorage.getItem(KEY_SEL_ID);

      if (!model) return;

      const msg = `Нужна консультация по модели: ${model}${invId ? ` (ID: ${invId})` : ""}. Подскажите, что важно проверить перед покупкой и как оформить заявку на сайте.`;
      chatInput.value = msg;
      chatInput.focus();
      await handleSend(msg);
      chatInput.value = "";
    });
  }

  // Кнопка “сбросить контекст”
  if (btnClearContext) {
    btnClearContext.addEventListener("click", () => {
      localStorage.removeItem(KEY_SEL_MODEL);
      localStorage.removeItem(KEY_SEL_ID);
      localStorage.removeItem(KEY_CONTEXT_BANNER);
      renderContextBar();
      addSystemMessage("Контекст сброшен. Если нужно — выберите модель на главной странице и вернитесь в чат.");
    });
  }

  // Быстрые вопросы
  if (quickActions) {
    quickActions.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-quick]");
      if (!btn) return;

      const text = btn.getAttribute("data-quick") || "";
      await handleSend(text);
    });
  }

  renderContextBar();
  ensureContextBannerOnce();
}


async function refreshApiStatus() {
  try {
    const ok = await pingApi();
    setApiStatus(ok);
  } catch {
    setApiStatus(false);
  }
}

async function onLoggedIn() {
  // После логина создаём сессию и разрешаем чат
  try {
    await ensureSession();
    // Опционально: подтянуть историю с сервера, чтобы показать Python-часть
    await syncHistoryFromServer();
    // затем перерисовать из localStorage
    clearChatWindow();
    restoreChatFromLocalStorage();
  initContextUx();
    setChatControlsDisabled(false);
    setChatError("");
  } catch (e) {
    setChatControlsDisabled(true);
    setChatError(`Не удалось подготовить чат: ${e.message}`);
  }
}

// init
await refreshApiStatus();

initAuth({ onLoggedIn });

// восстанавливаем чат из localStorage
restoreChatFromLocalStorage();
  initContextUx();

// если токен уже есть — сразу включаем чат
if (loadToken()) {
  await onLoggedIn();
} else {
  setChatControlsDisabled(true);
}

// Отправка сообщения кнопкой и Enter (submit формы) — по критериям
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatInput.value;
  chatInput.value = "";
  await handleSend(text);
  chatInput.focus();
});

btnClear.addEventListener("click", () => {
  // Очистка диалога (по критериям)
  clearMessages();
  clearSessionId(); // при желании начинаем новую сессию на сервере после следующего логина
  clearChatWindow();
  setChatError("Чат очищен.");
});
