import { apiFetch, setToken, getToken } from "./api.js";

function qs(sel) {
  return document.querySelector(sel);
}

function showAlert(message) {
  const el = qs("#alert");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
}

function hideAlert() {
  const el = qs("#alert");
  if (!el) return;
  el.classList.add("hidden");
  el.textContent = "";
}

async function handleLogin(form) {
  hideAlert();
  const payload = Object.fromEntries(new FormData(form).entries());
  const { data } = await apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify(payload) });
  setToken(data.token);

  // Show animation overlay
  const overlay = document.getElementById('loginOverlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');

    // Wait for animation
    setTimeout(() => {
      window.location.href = "/dashboard.html";
    }, 2000);
  } else {
    window.location.href = "/dashboard.html";
  }
}

async function handleRegister(form) {
  hideAlert();
  const payload = Object.fromEntries(new FormData(form).entries());
  const { data } = await apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
  setToken(data.token);
  window.location.href = "/dashboard.html";
}

function boot() {
  if (getToken() && (window.location.pathname.endsWith("/login.html") || window.location.pathname.endsWith("/register.html"))) {
    window.location.href = "/dashboard.html";
    return;
  }

  const loginForm = qs("#loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await handleLogin(loginForm);
      } catch (err) {
        showAlert(err.message || "Login failed");
      }
    });
  }

  const registerForm = qs("#registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await handleRegister(registerForm);
      } catch (err) {
        showAlert(err.message || "Registration failed");
      }
    });
  }
}

boot();

