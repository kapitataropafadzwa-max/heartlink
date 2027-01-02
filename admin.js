
import { supabase } from "./supabase.js";

const adminMessage = document.getElementById("adminMessage");
const logoutButton = document.getElementById("adminLogout");

function showMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.style.color = isError ? "#d93025" : "#777187";
}

async function loadAdminDashboard() {
  showMessage("Verifying administrator access...");

  try {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !authData.user) {
      window.location.replace("index.html");
      return;
    }

    if (!authData.user.email_confirmed_at) {
      showMessage("Please confirm your email first.", true);
      return;
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("heartlink_is_admin");

    if (adminError || isAdmin !== true) {
      showMessage(
        "Access denied. Administrator permissions are required.",
        true
      );
      return;
    }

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
