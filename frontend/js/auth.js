import { register, login } from "./api.js";
import { saveToken, clearToken, clearSessionId, clearMessages } from "./storage.js";
import { setChatError, setChatControlsDisabled } from "./ui.js";

// Этот модуль отвечает за формы входа/регистрации.

const authRoot = document.querySelector("#auth");

const loginForm = document.querySelector("#login-form");
const loginEmail = document.querySelector("#login-email");
const loginPassword = document.querySelector("#login-password");
const authError = document.querySelector("#auth-error");

const registerForm = document.querySelector("#register-form");
const regEmail = document.querySelector("#reg-email");
const regPassword = document.querySelector("#reg-password");
const regError = document.querySelector("#reg-error");

const btnOpenRegister = document.querySelector("#btn-open-register");
const btnBackLogin = document.querySelector("#btn-back-login");
const btnLogout = document.querySelector("#btn-logout");

function showLogin() {
  registerForm.classList.add("auth__form--hidden");
  loginForm.classList.remove("auth__form--hidden");
  authError.textContent = "";
  regError.textContent = "";
}

function showRegister() {
  loginForm.classList.add("auth__form--hidden");
  registerForm.classList.remove("auth__form--hidden");
  authError.textContent = "";
  regError.textContent = "";
}

export function initAuth({ onLoggedIn }) {
  btnOpenRegister.addEventListener("click", showRegister);
  btnBackLogin.addEventListener("click", showLogin);

  btnLogout.addEventListener("click", () => {
    clearToken();
    clearSessionId();
    clearMessages();
    setChatError("");
    setChatControlsDisabled(true);
    authError.textContent = "Вы вышли. Выполните вход снова.";
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authError.textContent = "";

    // Простая валидация формы (по критериям)
    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!email || !password) {
      authError.textContent = "Введите email и пароль.";
      return;
    }

    try {
      const res = await login(email, password);
      saveToken(res.access_token);
      authError.textContent = "Успешный вход.";
      await onLoggedIn();
    } catch (err) {
      authError.textContent = err.message;
    }
  });

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    regError.textContent = "";

    const email = regEmail.value.trim();
    const password = regPassword.value;

    if (!email || password.length < 6) {
      regError.textContent = "Укажите корректный email и пароль (минимум 6 символов).";
      return;
    }

    try {
      await register(email, password);
      regError.textContent = "Аккаунт создан. Теперь выполните вход.";
      showLogin();
      loginEmail.value = email;
    } catch (err) {
      regError.textContent = err.message;
    }
  });
}
