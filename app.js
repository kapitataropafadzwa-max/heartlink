// ======================================
// HEARTLINK APPLICATION
// ======================================
const SUPPORT_NUMBER = "263714562509";
const navigation = document.getElementById("navigation");
const menuToggle = document.getElementById("menuToggle");
const authModal = document.getElementById("authModal");
const paymentModal = document.getElementById("paymentModal");
let selectedPlan = "";
// ======================================
// MOBILE NAVIGATION
// ======================================
menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
});
navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
  });
});
// ======================================
// MODAL FUNCTIONS
// ======================================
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
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal.show").forEach(closeModal);
  }
});
// ======================================
// LOGIN AND REGISTRATION INTERFACE
// ======================================
function openAuth(mode) {
  const title = document.getElementById("authTitle");
  const name = document.getElementById("authName");
  const password = document.getElementById("authPassword");
  const ageConfirm = document.getElementById("ageConfirm");
  const message = document.getElementById("authMessage");
  const isRegister = mode === "register";
  title.textContent = isRegister
    ? "Join HeartLink"
    : "Welcome Back";
  name.style.display = isRegister ? "block" : "none";
  name.required = isRegister;
  ageConfirm.parentElement.style.display =
    isRegister ? "flex" : "none";
  ageConfirm.required = isRegister;
  password.autocomplete = isRegister
    ? "new-password"
    : "current-password";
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
// ======================================
// AUTHENTICATION PLACEHOLDER
// ======================================
document.getElementById("authForm").addEventListener("submit", event => {
  event.preventDefault();
  const message = document.getElementById("authMessage");
  message.textContent =
    "Authentication is not connected yet. Complete Stage 2 to create a real account.";
});
// ======================================
// MEMBERSHIP SELECTION
// ======================================
document.querySelectorAll("[data-plan]").forEach(button => {
  button.addEventListener("click", () => {
    selectedPlan = button.dataset.plan;
    const description =
      document.getElementById("paymentDescription");
    const amount = selectedPlan === "Premium"
      ? "$1.00"
      : "$1.99";
    description.textContent =
      selectedPlan + " membership — " + amount + " per month.";
    openModal(paymentModal);
  });
});
// ======================================
// WHATSAPP PAYMENT REQUEST
// ======================================
document.getElementById("whatsappPayment").addEventListener("click", () => {
  if (!selectedPlan) {
    alert("Please select a membership plan first.");
    return;
  }
  const amount = selectedPlan === "Premium"
    ? "$1.00"
    : "$1.99";
  const message =
    "Hi, I need to pay for my HeartLink " +
    selectedPlan +
    " membership (" + amount + "/month). Please send me the EcoCash payment instructions.";
  const whatsappURL =
    "https://wa.me/" +
    SUPPORT_NUMBER +
    "?text=" +
    encodeURIComponent(message);
  window.open(whatsappURL, "_blank", "noopener,noreferrer");
});
// ======================================
// APPLICATION STATUS
// ======================================
console.log("HeartLink website interface loaded.");
console.log("Backend connection: pending Stage 2.");
