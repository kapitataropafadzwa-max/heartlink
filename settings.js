
import { supabase } from "./supabase.js";

const logoutButton = document.getElementById("settingsLogout");
const settingsMessage = document.getElementById("settingsMessage");

function showMessage(message, isError = false) {
  settingsMessage.textContent = message;
  settingsMessage.style.color = isError ? "#d93025" : "#777187";
}

async function checkSession() {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }
  } catch (error) {
    console.error("Settings authentication error:", error);
    showMessage("Unable to verify your account.", true);
  }
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  showMessage("Signing out...");

  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    window.location.replace("index.html");

  } catch (error) {
    logoutButton.disabled = false;
    showMessage("Logout failed. Please try again.", true);
    console.error(error);
  }
});

checkSession();
