
import { supabase } from "./supabase.js";

const logoutButton = document.getElementById("logoutButton");
const membershipMessage = document.getElementById("membershipMessage");
const planButtons = document.querySelectorAll(".select-plan");

function showMessage(message, isError = false) {
  membershipMessage.textContent = message;
  membershipMessage.style.color = isError ? "#d93025" : "#777187";
}

async function checkAccount() {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email before accessing membership.");
      planButtons.forEach(button => button.disabled = true);
      return;
    }

    showMessage("Choose a membership plan to see the next steps.");

  } catch (error) {
    console.error("Membership account error:", error);
    showMessage("Unable to verify your account.", true);
  }
}

planButtons.forEach(button => {
  button.addEventListener("click", () => {
    const plan = button.dataset.plan;

    showMessage(
      `${plan} selected. Payment and membership activation will be available after secure backend setup. No payment has been made.`
    );
  });
});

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

checkAccount();
