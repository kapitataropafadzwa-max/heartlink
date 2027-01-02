
import { supabase } from "./supabase.js";

// Dashboard elements
const userName = document.getElementById("userName");
const profileName = document.getElementById("profileName");
const userEmail = document.getElementById("userEmail");
const userInitial = document.getElementById("userInitial");
const dashboardMessage = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");

// Profile section elements
const profileDisplayName = document.getElementById("profileDisplayName");
const profileEmail = document.getElementById("profileEmail");
const profileInitial = document.getElementById("profileInitial");

// Navigation elements
const navItems = document.querySelectorAll(".nav-item");
const dashboardViews = document.querySelectorAll(".dashboard-view");

// Switch dashboard sections
function showView(viewId) {
  dashboardViews.forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });

  navItems.forEach((item) => {
    item.classList.toggle(
      "active",
      item.dataset.view === viewId
    );
  });
}

// Bottom navigation clicks
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const viewId = item.dataset.view;
    showView(viewId);
  });
});

// Load logged-in user and profile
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

    const email = user.email || "Email unavailable";
    const initial = name.charAt(0).toUpperCase();

    // Main account information
    userName.textContent = name;
    profileName.textContent = name;
    userEmail.textContent = email;
    userInitial.textContent = initial;

    // Profile section information
    profileDisplayName.textContent = name;
    profileEmail.textContent = email;
    profileInitial.textContent = initial;

    dashboardMessage.textContent = "Your dashboard is ready.";

    // Open Chats by default
    showView("chatsView");

  } catch (error) {
    console.error("Dashboard error:", error);

    dashboardMessage.textContent =
      "Unable to load your dashboard. Please refresh.";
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

    dashboardMessage.textContent =
      "Logout failed. Please try again.";

    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";
  }
});

// Start dashboard
loadDashboard();

