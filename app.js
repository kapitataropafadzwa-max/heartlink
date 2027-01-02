
import { supabase } from "./supabase.js";

const SUPPORT_NUMBER = "263714562509";

const navMenu = document.getElementById("navMenu");
const menuToggle = document.getElementById("menuToggle");
const authModal = document.getElementById("authModal");
const paymentModal = document.getElementById("paymentModal");
const authForm = document.getElementById("authForm");

const forgotPasswordGroup =
  document.getElementById("forgotPasswordGroup");

const forgotPasswordButton =
  document.getElementById("forgotPassword");

let authMode = "register";
let selectedPlan = "";

menuToggle.addEventListener("click", () => {
  navMenu.classList.toggle("open");
});

navMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
  });
});

function openModal(modal) {
  modal.classList.add("show");
}

function closeModal(modal) {
  modal.classList.remove("show");
}

document.getElementById("closeAuth").addEventListener("click", () => {
  closeModal(authModal);
});

document.getElementById("closePayment").addEventListener("click", () => {
  closeModal(paymentModal);
});

[authModal, paymentModal].forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal(authModal);
    closeModal(paymentModal);
  }
});

function openAuth(mode) {
  authMode = mode;

  const title = document.getElementById("authTitle");
  const usernameGroup = document.getElementById("usernameGroup");
  const username = document.getElementById("username");
  const ageGroup = document.getElementById("ageGroup");
  const ageConfirm = document.getElementById("ageConfirm");
  const submit = document.getElementById("authSubmit");
  const message = document.getElementById("authMessage");

  const registering = mode === "register";

  title.textContent = registering ? "Join HeartLink" : "Welcome Back";

  usernameGroup.style.display = registering ? "block" : "none";
  username.required = registering;

  ageGroup.style.display = registering ? "block" : "none";
  ageConfirm.required = registering;
  ageConfirm.checked = false;

  forgotPasswordGroup.style.display =
    registering ? "none" : "block";

  submit.textContent = registering ? "Create Account" : "Login";
  message.textContent = "";

  openModal(authModal);
}

document.getElementById("openLogin").addEventListener("click", () => {
  openAuth("login");
});

document.getElementById("openRegister").addEventListener("click", () => {
  openAuth("register");
});

document.getElementById("heroJoin").addEventListener("click", () => {
  openAuth("register");
});

document.getElementById("freePlan").addEventListener("click", () => {
  openAuth("register");
});

// FORGOT PASSWORD
forgotPasswordButton.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("authMessage");

  if (!email) {
    message.textContent = "Enter your email address first.";
    return;
  }

  forgotPasswordButton.disabled = true;
  forgotPasswordButton.textContent = "Sending reset link...";

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo:
          "https://kapitataropafadzwa-max.github.io/heartlink/reset-password.html"
      }
    );

    if (error) throw error;

    message.textContent =
      "If an account exists for this email, a password reset link will be sent.";

  } catch (error) {
    console.error("Password reset error:", error);

    message.textContent =
      error.message || "Unable to request a password reset.";

  } finally {
    forgotPasswordButton.disabled = false;
    forgotPasswordButton.textContent = "Forgot your password?";
  }
});

// SUPABASE AUTHENTICATION
authForm.addEventListener("submit", async event => {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const ageConfirm = document.getElementById("ageConfirm").checked;
  const message = document.getElementById("authMessage");
  const submit = document.getElementById("authSubmit");

  message.textContent = "";

  if (authMode === "register") {
    if (!ageConfirm) {
      message.textContent =
        "Please confirm your age information is accurate.";
      return;
    }

    if (username.length < 3 || username.length > 20) {
      message.textContent =
        "Display name must be 3–20 characters.";
      return;
    }
  }

  submit.disabled = true;
  submit.textContent = "Please wait...";

  try {
    if (authMode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: username
          }
        }
      });

      if (error) throw error;

      message.textContent = data.session
        ? "Your account has been created successfully."
        : "Registration received. Check your email for a confirmation link.";

    } else {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password
        });

      if (error) throw error;

      if (!data.user || !data.session) {
        throw new Error("Login was not completed.");
      }

      closeModal(authModal);
      window.location.href = "dashboard.html";
      return;
    }

  } catch (error) {
    console.error("HeartLink error:", error);

    message.textContent =
      error.message || "Unable to complete your request.";

  } finally {
    submit.disabled = false;
    submit.textContent =
      authMode === "register" ? "Create Account" : "Login";
  }
});

// MEMBERSHIP PLANS
document.querySelectorAll("[data-plan]").forEach(button => {
  button.addEventListener("click", () => {
    selectedPlan = button.dataset.plan;

    const amount =
      selectedPlan === "Premium" ? "$1.00" : "$1.99";

    document.getElementById("paymentDescription").textContent =
      selectedPlan + " membership — " + amount + " per month.";

    openModal(paymentModal);
  });
});

// WHATSAPP PAYMENT REQUEST
document.getElementById("whatsappPayment").addEventListener("click", event => {
  if (!selectedPlan) {
    event.preventDefault();
    return;
  }

  const amount =
    selectedPlan === "Premium" ? "$1.00" : "$1.99";

  const message =
    "Hello HeartLink Support. I would like information about the " +
    selectedPlan + " membership (" + amount + " per month).";

  event.currentTarget.href =
    "https://wa.me/" + SUPPORT_NUMBER +
    "?text=" + encodeURIComponent(message);
});

console.log("HeartLink application loaded.");


