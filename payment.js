
import { supabase } from "./supabase.js";

const selectedPlan = document.getElementById("selectedPlan");
const selectedPrice = document.getElementById("selectedPrice");
const paymentMessage = document.getElementById("paymentMessage");
const paymentRequestButton = document.getElementById("paymentRequestButton");
const logoutButton = document.getElementById("logoutButton");

const plans = {
  Free: "$0.00 / month",
  Premium: "$1.00 / month",
  Pro: "$1.99 / month"
};

function showMessage(message, isError = false) {
  paymentMessage.textContent = message;
  paymentMessage.style.color = isError ? "#d93025" : "#777187";
}

function loadSelectedPlan() {
  const params = new URLSearchParams(window.location.search);
  const plan = params.get("plan");

  if (plan && plans[plan]) {
    selectedPlan.textContent = plan;
    selectedPrice.textContent = plans[plan];
  } else {
    selectedPlan.textContent = "Not selected";
    selectedPrice.textContent = "$0.00 / month";
  }
}

async function checkAccount() {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before continuing.", true);
      return;
    }

    showMessage(
      "Payment verification is not available yet. No payment will be taken."
    );

  } catch (error) {
    console.error("Payment account error:", error);
    showMessage("Unable to verify your account.", true);
  }
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    logoutButton.disabled = false;
    showMessage("Logout failed: " + error.message, true);
    return;
  }

  window.location.replace("index.html");
});

loadSelectedPlan();
checkAccount();
