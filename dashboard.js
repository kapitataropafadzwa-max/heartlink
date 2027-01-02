
import { supabase } from "./supabase.js";

// Dashboard elements
const dashboardMessage = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");

const userName = document.getElementById("userName");
const profileName = document.getElementById("profileName");
const userEmail = document.getElementById("userEmail");
const userInitial = document.getElementById("userInitial");

// Display messages
function showMessage(message, isError = false) {
  dashboardMessage.textContent = message;
  dashboardMessage.style.color = isError ? "#d93025" : "#777187";
}

// Load account information
async function loadDashboard() {
  showMessage("Loading your account...");

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    const user = data.user;

    // Load member profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("display_name, username")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Profile loading error:", profileError);
    }

    // Determine display name
    const name =
      profile?.display_name ||
      profile?.username ||
      user.user_metadata?.display_name ||
      user.user_metadata?.username ||
      "HeartLink Member";

    const email = user.email || "Email unavailable";
    const initial = name.charAt(0).toUpperCase();

    // Update dashboard
    userName.textContent = name;
    profileName.textContent = name;
    userEmail.textContent = email;
    userInitial.textContent = initial;

    showMessage("");

  } catch (error) {
    console.error("Dashboard error:", error);

    showMessage(
      "Unable to load your account. Please refresh.",
      true
    );
  }
}

// Logout
logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  logoutButton.textContent = "Logging out...";

  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    window.location.replace("index.html");

  } catch (error) {
    console.error("Logout error:", error);

    showMessage("Logout failed. Please try again.", true);

    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";
  }
});

// Start dashboard
loadDashboard();

