
import { supabase } from "./supabase.js";

const adminMessage = document.getElementById("adminMessage");
const logoutButton = document.getElementById("adminLogout");

function showMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.style.color = isError ? "#d93025" : "#777187";
}

async function loadAdminDashboard() {
  showMessage("Checking your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    if (!data.user.email_confirmed_at) {
      showMessage("Please confirm your email first.", true);
      return;
    }

    showMessage(
      "Admin dashboard preview loaded. Administrator permissions and management tools are awaiting secure backend configuration."
    );

  } catch (error) {
    console.error("Admin dashboard error:", error);
    showMessage("Unable to load the dashboard.", true);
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

loadAdminDashboard();

