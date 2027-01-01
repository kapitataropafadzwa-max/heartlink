
import { supabase } from "./supabase.js";

// HEARTLINK APPLICATION
const SUPPORT_NUMBER = "263714562509";

const navigation = document.getElementById("navigation");
const menuToggle = document.getElementById("menuToggle");
const authModal = document.getElementById("authModal");
const paymentModal = document.getElementById("paymentModal");
const authForm = document.getElementById("authForm");

let selectedPlan = "";
let authMode = "register";

// MOBILE NAVIGATION
menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
  });
});

// MODAL FUNCTIONS
function openModal(modal) {
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(modal) {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    closeModal(button.closest(".modal"));
  });
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) closeModal(modal);
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.show").forEach(closeModal);
  }
});

// LOGIN AND REGISTRATION INTERFACE
function openAuth(mode) {
  authMode = mode;

  const title = document.getElementById("authTitle");
  const name = document.getElementById("authName");
  const password = document.getElementById("authPassword");
  const ageConfirm = document.getElementById("ageConfirm");
  const message = document.getElementById("authMessage");

  const isRegister = mode === "register";

  title.textContent = isRegister ? "Join HeartLink" : "Welcome Back";

  name.style.display = isRegister ? "block" : "none";
  name.required = isRegister;

  ageConfirm.parentElement.style.display = isRegister ? "flex" : "none";
  ageConfirm.required = isRegister;
  ageConfirm.checked = false;

  password.autocomplete = isRegister
    ? "new-password"
    : "current-password";

  authForm.querySelector('button[type="submit"]').textContent =
    isRegister ? "Create Account" : "Login";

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

// REAL SUPABASE AUTHENTICATION
authForm.addEventListener("submit", async event => {
  event.preventDefault();

  const message = document.getElementById("authMessage");
  const username = document.getElementById("authName").value.trim();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const ageConfirm = document.getElementById("ageConfirm").checked;
  const submitButton = authForm.querySelector('button[type="submit"]');

  message.textContent = "";

  if (authMode === "register") {
    if (!ageConfirm) {
      message.textContent = "Please confirm the age eligibility requirement.";
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      message.textContent =
        "Username must be 3–20 characters, using letters, numbers or underscores.";
      return;
    }
  }

  submitButton.disabled = true;
  submitButton.textContent = "Please wait...";

  try {
    if (authMode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            display_name: username,
            age_band: "13-17"
          }
        }
      });

      if (error) throw error;

      if (data.session) {
        message.textContent =
          "Account created. Your email has been verified.";
      } else {
        message.textContent =
          "Registration received. Check your email for the confirmation link.";
      }

      authForm.reset();
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      message.textContent = "Login successful.";
      authForm.reset();

      // Keep the user on the site for now.
      // A member dashboard will be added in a later stage.
    }
  } catch (error) {
    console.error("HeartLink authentication error:", error);
    message.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent =
      authMode === "register" ? "Create Account" : "Login";
  }
});

// MEMBERSHIP SELECTION
document.querySelectorAll("[data-plan]").forEach(button => {
  button.addEventListener("click", () => {
    selectedPlan = button.dataset.plan;

    const amount = selectedPlan === "Premium" ? "$1.00" : "$1.99";

    document.getElementById("paymentDescription").textContent =
      selectedPlan + " membership — " + amount + " per month.";

    openModal(paymentModal);
  });
});

// WHATSAPP PAYMENT REQUEST
document.getElementById("whatsappPayment").addEventListener("click", () => {
  if (!selectedPlan) {
    alert("Please select a membership plan first.");
    return;
  }

  const amount = selectedPlan === "Premium" ? "$1.00" : "$1.99";

  const message =
    "Hi, I need to pay for my HeartLink " +
    selectedPlan +
    " membership (" + amount +
    "/month). Please send me the payment instructions.";

  const whatsappURL =
    "https://wa.me/" +
    SUPPORT_NUMBER +
    "?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank", "noopener,noreferrer");
});

console.log("HeartLink application loaded.");
console.log("Supabase client configured.");
