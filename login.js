document.addEventListener("DOMContentLoaded", () => {
  initializeLoginPage();
});

let isLoggingIn = false;

function initializeLoginPage() {
  setupEventListeners();
  // Only check existing session if not coming from logout
  const isLogoutRedirect = new URLSearchParams(window.location.search).get(
    "logout"
  );
  if (!isLogoutRedirect) {
    checkExistingSession();
  }
  initializeAnimations();
}

function setupEventListeners() {
  const loginForm = document.getElementById("loginForm");
  const passwordToggle = document.getElementById("passwordToggle");

  // Login form submission
  loginForm?.addEventListener("submit", handleLoginSubmit);

  // Password toggle functionality
  passwordToggle?.addEventListener("click", togglePasswordVisibility);

  // Enhanced form interactions
  setupFormEnhancements();
}

function setupFormEnhancements() {
  const inputs = document.querySelectorAll(".form-input");

  inputs.forEach((input) => {
    input.addEventListener("focus", (e) => {
      const inputBorder = e.target.nextElementSibling;
      if (inputBorder && inputBorder.classList.contains("input-border")) {
        inputBorder.style.transform = "scaleX(1)";
      }
    });

    input.addEventListener("blur", (e) => {
      const inputBorder = e.target.nextElementSibling;
      if (inputBorder && inputBorder.classList.contains("input-border")) {
        inputBorder.style.transform = "scaleX(0)";
      }
    });

    input.addEventListener("input", validateInput);
  });

  // Remember me functionality
  const rememberMe = document.getElementById("rememberMe");
  const usernameInput = document.getElementById("username");

  // Load remembered username
  const rememberedUsername = localStorage.getItem("rememberedUsername");
  if (rememberedUsername) {
    usernameInput.value = rememberedUsername;
    rememberMe.checked = true;
  }
}

function validateInput(e) {
  const input = e.target;
  const value = input.value.trim();

  input.classList.remove("valid", "invalid");

  if (value.length > 0) {
    if (input.type === "password" && value.length < 6) {
      input.classList.add("invalid");
    } else {
      input.classList.add("valid");
    }
  }
}

function checkExistingSession() {
  const urlParams = new URLSearchParams(window.location.search);
  const isLogoutRedirect = urlParams.get("logout");

  if (isLogoutRedirect === "true") {
    // Clear URL parameter
    window.history.replaceState({}, document.title, window.location.pathname);
    showNotification("You have been logged out successfully!", "success");
    return;
  }

  const isLoggedIn = sessionStorage.getItem("isLoggedIn");
  const loginTime = sessionStorage.getItem("loginTime");

  if (isLoggedIn === "true" && loginTime) {
    const currentTime = Date.now();
    const sessionDuration = currentTime - parseInt(loginTime);
    const maxSessionTime = 24 * 60 * 60 * 1000; // 24 hours

    if (sessionDuration < maxSessionTime) {
      showNotification("You are already logged in. Redirecting...", "info");
      setTimeout(() => {
        window.location.href = "admin_dashboard.html";
      }, 1000);
    } else {
      clearSession();
    }
  }
}

async function handleLoginSubmit(e) {
  e.preventDefault();

  if (isLoggingIn) return;

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const rememberMe = document.getElementById("rememberMe").checked;

  if (!username || !password) {
    showLoginMessage("Please fill in all fields.", "error");
    return;
  }

  if (username.length < 2) {
    showLoginMessage("Username must be at least 2 characters long.", "error");
    return;
  }

  if (password.length < 6) {
    showLoginMessage("Password must be at least 6 characters long.", "error");
    return;
  }

  await performLogin(username, password, rememberMe);
}

async function performLogin(username, password, rememberMe) {
  isLoggingIn = true;
  showLoadingState();

  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const validCredentials = [
      { username: "admin", password: "password123", role: "Administrator" },
      { username: "principal", password: "principal123", role: "Principal" },
      { username: "dean", password: "dean123", role: "Dean" },
    ];

    const user = validCredentials.find(
      (cred) => cred.username === username && cred.password === password
    );

    if (user) {
      await handleSuccessfulLogin(user, rememberMe);
    } else {
      handleFailedLogin();
    }
  } catch (error) {
    console.error("Login error:", error);
    showLoginMessage(
      "An error occurred during login. Please try again.",
      "error"
    );
    hideLoadingState();
    isLoggingIn = false;
  }
}

async function handleSuccessfulLogin(user, rememberMe) {
  sessionStorage.setItem("isLoggedIn", "true");
  sessionStorage.setItem("loginTime", Date.now().toString());
  sessionStorage.setItem("userRole", user.role);
  sessionStorage.setItem("username", user.username);

  if (rememberMe) {
    localStorage.setItem("rememberedUsername", user.username);
  } else {
    localStorage.removeItem("rememberedUsername");
  }

  const userPreferences = {
    lastLogin: new Date().toISOString(),
    loginCount: (parseInt(localStorage.getItem("loginCount")) || 0) + 1,
    theme: "modern",
  };
  localStorage.setItem("userPreferences", JSON.stringify(userPreferences));
  localStorage.setItem("loginCount", userPreferences.loginCount.toString());

  hideLoadingState();
  showSuccessModal();

  setTimeout(() => {
    window.location.href = "admin_dashboard.html";
  }, 2500);
}

function handleFailedLogin() {
  const attemptCount =
    parseInt(sessionStorage.getItem("failedAttempts") || "0") + 1;
  sessionStorage.setItem("failedAttempts", attemptCount.toString());

  let message = "Invalid username or password.";

  if (attemptCount >= 3) {
    message += ` You have ${attemptCount} failed attempts. Please check your credentials carefully.`;

    if (attemptCount >= 5) {
      message =
        "Too many failed attempts. Please wait a moment before trying again.";
    }
  }

  showLoginMessage(message, "error");
  hideLoadingState();
  isLoggingIn = false;

  const loginCard = document.querySelector(".login-card");
  loginCard.style.animation = "shake 0.5s ease-in-out";
  setTimeout(() => {
    loginCard.style.animation = "";
  }, 500);
}

function showLoadingState() {
  const loginButton = document.getElementById("loginButton");
  const buttonText = loginButton.querySelector(".button-text");
  const buttonLoader = loginButton.querySelector(".button-loader");

  loginButton.disabled = true;
  buttonText.style.opacity = "0";
  buttonLoader.style.display = "block";
}

function hideLoadingState() {
  const loginButton = document.getElementById("loginButton");
  const buttonText = loginButton.querySelector(".button-text");
  const buttonLoader = loginButton.querySelector(".button-loader");

  loginButton.disabled = false;
  buttonText.style.opacity = "1";
  buttonLoader.style.display = "none";
}

function showSuccessModal() {
  const successModal = document.getElementById("successModal");
  successModal.classList.add("show");
}

function showLoginMessage(message, type) {
  const loginMessage = document.getElementById("loginMessage");

  loginMessage.textContent = message;
  loginMessage.className = `login-message ${type} show`;

  setTimeout(() => {
    loginMessage.classList.remove("show");
  }, 5000);
}

function togglePasswordVisibility() {
  const passwordInput = document.getElementById("password");
  const passwordToggle = document.getElementById("passwordToggle");
  const icon = passwordToggle.querySelector("i");

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    icon.classList.remove("fa-eye");
    icon.classList.add("fa-eye-slash");
  } else {
    passwordInput.type = "password";
    icon.classList.remove("fa-eye-slash");
    icon.classList.add("fa-eye");
  }
}

function initializeAnimations() {
  const formElements = document.querySelectorAll(".form-group");
  formElements.forEach((element, index) => {
    element.style.animationDelay = `${0.1 * index}s`;
    element.style.animation = "slideInUp 0.6s ease-out both";
  });

  const shapes = document.querySelectorAll(".floating-shape");
  shapes.forEach((shape, index) => {
    shape.style.animationDelay = `${-index * 2}s`;
  });
}

function clearSession() {
  sessionStorage.removeItem("isLoggedIn");
  sessionStorage.removeItem("loginTime");
  sessionStorage.removeItem("userRole");
  sessionStorage.removeItem("username");
  sessionStorage.removeItem("failedAttempts");
}

function performLogout() {
  // Clear session data IMMEDIATELY
  clearSession();

  // Clear localStorage data (but keep remembered username if checked)
  const rememberedUsername = localStorage.getItem("rememberedUsername");

  // Clear any cached data
  if ("caches" in window) {
    caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        caches.delete(cacheName);
      });
    });
  }

  window.location.href = "index.html?logout=true";
}

// Enhanced notification system (unchanged)
function showNotification(message, type = "info") {
  // ... unchanged from your original code ...
}

// Session management utilities (unchanged)
// ... unchanged from your original code ...

// Keyboard shortcuts (unchanged)
document.addEventListener("keydown", (e) => {
  if (e.altKey && e.key === "l") {
    e.preventDefault();
    const usernameInput = document.getElementById("username");
    usernameInput.focus();
  }

  if (e.key === "Escape") {
    const openModal = document.querySelector(".modal-overlay.show");
    if (openModal) {
      openModal.classList.remove("show");
    }
  }
});

window.performLogout = performLogout;
window.sessionManager = sessionManager;
window.showNotification = showNotification;

// Auto-save form data (for better UX)
window.addEventListener("beforeunload", () => {
  const username = document.getElementById("username").value;
  const rememberMe = document.getElementById("rememberMe").checked;

  if (rememberMe && username) {
    localStorage.setItem("tempUsername", username);
  }
});

window.addEventListener("load", () => {
  const tempUsername = localStorage.getItem("tempUsername");
  if (tempUsername && !document.getElementById("username").value) {
    document.getElementById("username").value = tempUsername;
    localStorage.removeItem("tempUsername");
  }
});

window.addEventListener("beforeunload", () => {
  const passwordInput = document.getElementById("password");
  if (passwordInput) {
    passwordInput.value = "";
  }
});
