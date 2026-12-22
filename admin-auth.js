(() => {
  "use strict";

  // After deploying the Worker, replace this with the exact workers.dev URL
  // printed in the GitHub Actions deployment log.
  const AUTH_API_URL = "https://proyash5-admin-auth.mhshafi96.workers.dev";
  const ADMIN_USERNAME = "ahrafi123";

  let accessToken = null;
  let expiresAt = 0;

  const form = document.getElementById("admin-login-form");
  const modal = document.getElementById("admin-login-modal");
  const passwordInput = document.getElementById("admin-login-password");
  if (!form || !modal || !passwordInput) return;

  function notify(message) {
    const toast = document.getElementById("toast");
    if (!toast) {
      window.alert(message);
      return;
    }
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(window.__proyash5AdminToastTimer);
    window.__proyash5AdminToastTimer = window.setTimeout(() => toast.classList.remove("show"), 4000);
  }

  function isAuthenticated() {
    return Boolean(accessToken && Date.now() < expiresAt);
  }

  const panel = document.createElement("div");
  panel.id = "admin-auth-status";
  panel.className = "admin-login-note";
  panel.hidden = true;

  const panelTitle = document.createElement("strong");
  panelTitle.textContent = "Administrator authenticated";

  const panelText = document.createElement("p");
  panelText.textContent =
    "Signed in as " + ADMIN_USERNAME +
    ". The publishing dashboard is now available. This browser-tab session expires in four hours.";

  const actions = document.createElement("div");
  actions.className = "modal-actions";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "btn btn-ghost";
  closeButton.textContent = "Close";
  closeButton.addEventListener("click", () => modal.classList.remove("open"));

  const signOutButton = document.createElement("button");
  signOutButton.type = "button";
  signOutButton.className = "btn btn-dark";
  signOutButton.textContent = "Sign out";

  function clearSession(showMessage = true) {
    accessToken = null;
    expiresAt = 0;
    passwordInput.value = "";
    form.hidden = false;
    panel.hidden = true;
    if (showMessage) notify("You have signed out of the administrator session.");
    window.dispatchEvent(new CustomEvent("proyash5:admin-logout"));
  }

  signOutButton.addEventListener("click", () => clearSession(true));
  actions.append(closeButton, signOutButton);
  panel.append(panelTitle, panelText, actions);
  form.insertAdjacentElement("afterend", panel);

  window.PROYAHH5Admin = Object.freeze({
    isAuthenticated,
    async verify() {
      if (!isAuthenticated()) {
        clearSession(false);
        return false;
      }

      try {
        const response = await fetch(AUTH_API_URL + "/verify", {
          method: "POST",
          mode: "cors",
          credentials: "omit",
          headers: { "Authorization": "Bearer " + accessToken }
        });

        if (!response.ok) {
          clearSession(false);
          return false;
        }
        return true;
      } catch {
        return false;
      }
    },
    async publicRequest(path, options = {}) {
      return fetch(AUTH_API_URL + path, { ...options, mode: "cors", credentials: "omit" });
    },
    async request(path, options = {}) {
      if (!(await window.PROYAHH5Admin.verify())) {
        throw new Error("Your administrator session has expired. Please sign in again.");
      }
      const headers = new Headers(options.headers || {});
      headers.set("Authorization", "Bearer " + accessToken);
      return fetch(AUTH_API_URL + path, { ...options, headers, mode: "cors", credentials: "omit" });
    },
    signOut: () => clearSession(true)
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();

    if (AUTH_API_URL.includes("REPLACE-WITH-YOUR-WORKER-URL")) {
      notify("Admin login is not configured yet. Follow ADMIN-SETUP.md and add your Worker URL to admin-auth.js.");
      return;
    }

    const username = document.getElementById("admin-login-username")?.value.trim() || "";
    const password = passwordInput.value;
    const submitButton = form.querySelector('button[type="submit"]');

    if (!username || !password) {
      notify("Enter your administrator password.");
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Signing in…";
    }

    try {
      const response = await fetch(AUTH_API_URL + "/login", {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      let result = {};
      try {
        result = await response.json();
      } catch {
        throw new Error("The authentication service returned an invalid response.");
      }

      if (!response.ok || !result.ok || !result.token) {
        throw new Error(result.error || "Administrator sign-in failed.");
      }

      accessToken = result.token;
      expiresAt = Number(result.expiresAt) || 0;
      passwordInput.value = "";
      form.hidden = true;
      panel.hidden = false;
      notify("Administrator authentication successful.");
      window.dispatchEvent(new CustomEvent("proyash5:admin-login", {
        detail: { username: ADMIN_USERNAME, expiresAt }
      }));
    } catch (error) {
      accessToken = null;
      expiresAt = 0;
      notify(error instanceof Error ? error.message : "Could not reach the authentication service.");
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Sign in";
      }
    }
  }, true);
})();