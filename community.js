
import { supabase } from "./supabase.js";

const userName = document.getElementById("userName");
const profileName = document.getElementById("profileName");
const userEmail = document.getElementById("userEmail");
const userInitial = document.getElementById("userInitial");
const dashboardMessage = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");

async function loadDashboard() {
  dashboardMessage.textContent = "Loading your account...";

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("index.html");
      return;
    }

    const user = data.user;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Profile loading error:", profileError);
    }

    const name =
      profile?.display_name ||
      user.user_metadata?.display_name ||
      user.user_metadata?.username ||
      "HeartLink Member";

    userName.textContent = name;
    profileName.textContent = name;
    userEmail.textContent = user.email || "Email unavailable";
    userInitial.textContent = name.charAt(0).toUpperCase();

    dashboardMessage.textContent = "Your dashboard is ready.";

  } catch (error) {
    console.error("Dashboard error:", error);
    dashboardMessage.textContent =
      "Unable to load your dashboard. Please refresh.";
  }
}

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

    dashboardMessage.textContent =
      "Logout failed. Please try again.";

    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";
  }
});

loadDashboard();

