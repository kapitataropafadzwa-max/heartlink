
import { supabase } from "./supabase.js";

const adminMessage = document.getElementById("adminMessage");
const logoutButton = document.getElementById("adminLogout");
const adminWarning = document.getElementById("adminWarning");

function showMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.style.color = isError ? "#d93025" : "#777187";
}

async function loadAdminDashboard() {
  showMessage("Checking administrator access...");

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

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("heartlink_is_admin");

    if (adminError || isAdmin !== true) {
      if (adminWarning) adminWarning.hidden = false;
      showMessage("Access denied. Administrator permissions required.", true);
      return;
    }

    if (adminWarning) adminWarning.hidden = true;

    showMessage(
      "Administrator access verified. Welcome to HeartLink Admin."
    );

  } catch (error) {
    console.error("Admin dashboard error:", error);
    showMessage("Unable to verify administrator access.", true);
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
