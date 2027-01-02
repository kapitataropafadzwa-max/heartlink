
import { supabase } from "./supabase.js";

// Main elements
const dashboardMessage = document.getElementById("dashboardMessage");
const logoutButton = document.getElementById("logoutButton");

const profileDisplayName = document.getElementById("profileDisplayName");
const profileEmail = document.getElementById("profileEmail");
const profileInitial = document.getElementById("profileInitial");

// Navigation
const navItems = document.querySelectorAll(".nav-item");
const dashboardViews = document.querySelectorAll(".dashboard-view");

// Switch dashboard screens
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

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Bottom navigation
navItems.forEach((item) => {
  item.addEventListener("click", () => {
    showView(item.dataset.view);
  });
});

// Other buttons that open dashboard sections
document.querySelectorAll("[data-open-view]").forEach((button) => {
  button.addEventListener("click", () => {
    showView(button.dataset.openView);
  });
});

// Chat filters
const filterButtons = document.querySelectorAll(".filter-button");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((filter) => {
      filter.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// Search conversations
const chatSearch = document.getElementById("chatSearch");

if (chatSearch) {
  chatSearch.addEventListener("input", () => {
    const searchText = chatSearch.value.toLowerCase();

    document.querySelectorAll(".conversation-row").forEach((row) => {
      const matches = row.textContent.toLowerCase().includes(searchText);
      row.style.display = matches ? "" : "none";
    });
  });
}

// Load account information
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

    profileDisplayName.textContent = name;
    profileEmail.textContent = email;
    profileInitial.textContent = initial;

    dashboardMessage.textContent = "";

    showView("chatsView");

  } catch (error) {
    console.error("Dashboard error:", error);

    dashboardMessage.textContent =
      "Unable to load your account. Please refresh.";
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
    logoutButton.textContent = "Log out";
  }
});

// Start
loadDashboard();

